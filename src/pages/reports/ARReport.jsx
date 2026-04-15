import { useState, useEffect } from 'react'
import { AlertTriangle, Users } from 'lucide-react'
import Card, { CardHeader } from '../../components/ui/Card'
import Badge from '../../components/ui/Badge'
import Loading from '../../components/ui/Loading'
import EmptyState from '../../components/ui/EmptyState'
import { supabase } from '../../lib/supabase'
import useToastStore from '../../store/toastStore'
import { formatCurrency, formatDate } from '../../lib/utils'

function getDaysBucket(daysPastDue) {
  if (daysPastDue <= 0) return 'Current'
  if (daysPastDue <= 30) return '1–30 days'
  if (daysPastDue <= 60) return '31–60 days'
  if (daysPastDue <= 90) return '61–90 days'
  return '90+ days'
}

function getBucketColor(bucket) {
  switch (bucket) {
    case 'Current': return 'green'
    case '1–30 days': return 'blue'
    case '31–60 days': return 'orange'
    case '61–90 days': return 'red'
    case '90+ days': return 'red'
    default: return 'gray'
  }
}

export default function ARReport() {
  const { error: showError } = useToastStore()
  const [loading, setLoading] = useState(true)
  const [rows, setRows] = useState([])
  const [summary, setSummary] = useState({})

  useEffect(() => {
    loadAR()
  }, [])

  const loadAR = async () => {
    try {
      setLoading(true)
      const { data, error } = await supabase
        .from('sales')
        .select(`
          id,
          reference_number,
          sale_date,
          total_amount_mvr,
          amount_paid_mvr,
          payment_status,
          customer:customers(id, name, code, credit_days)
        `)
        .not('payment_status', 'in', '("paid","cancelled")')
        .order('sale_date', { ascending: true })

      if (error) throw error

      const today = new Date()
      const aged = (data || []).map(sale => {
        const outstanding = (sale.total_amount_mvr || 0) - (sale.amount_paid_mvr || 0)
        const saleDate = new Date(sale.sale_date)
        const creditDays = sale.customer?.credit_days || 0
        const dueDate = new Date(saleDate)
        dueDate.setDate(dueDate.getDate() + creditDays)
        const daysPastDue = Math.floor((today - dueDate) / (1000 * 60 * 60 * 24))
        const bucket = getDaysBucket(daysPastDue)

        return {
          ...sale,
          outstanding,
          dueDate: dueDate.toISOString().split('T')[0],
          daysPastDue,
          bucket,
        }
      }).filter(r => r.outstanding > 0.01)

      // Summarize by bucket
      const buckets = {}
      for (const row of aged) {
        if (!buckets[row.bucket]) buckets[row.bucket] = 0
        buckets[row.bucket] += row.outstanding
      }

      setRows(aged)
      setSummary(buckets)
    } catch (err) {
      showError(err.message || 'Failed to load AR aging')
    } finally {
      setLoading(false)
    }
  }

  const totalOutstanding = rows.reduce((sum, r) => sum + r.outstanding, 0)
  const overdueTotal = rows.filter(r => r.daysPastDue > 0).reduce((sum, r) => sum + r.outstanding, 0)

  if (loading) return <Loading fullScreen text="Loading AR aging..." />

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">AR Aging</h1>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
          {rows.length} outstanding invoice{rows.length !== 1 ? 's' : ''}
        </p>
      </div>

      {/* Aging buckets */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {['Current', '1–30 days', '31–60 days', '90+ days'].map(bucket => {
          const amount = summary[bucket] || 0
          const color = getBucketColor(bucket)
          const colorMap = {
            green: 'bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-300',
            blue: 'bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300',
            orange: 'bg-orange-50 dark:bg-orange-900/20 text-orange-700 dark:text-orange-300',
            red: 'bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-300',
          }
          return (
            <div key={bucket} className={`p-3 rounded-ios-xl ${colorMap[color]}`}>
              <p className="text-xs font-semibold uppercase tracking-wide opacity-70 mb-1">{bucket}</p>
              <p className="text-lg font-bold">{formatCurrency(amount)}</p>
            </div>
          )
        })}
      </div>

      {/* Total + overdue */}
      <div className="grid grid-cols-2 gap-4">
        <div className="p-4 bg-gray-900 dark:bg-white rounded-ios-xl">
          <p className="text-xs text-gray-400 dark:text-gray-600 uppercase tracking-wide font-semibold mb-1">Total AR</p>
          <p className="text-2xl font-bold text-white dark:text-gray-900">{formatCurrency(totalOutstanding)}</p>
        </div>
        <div className="p-4 bg-red-50 dark:bg-red-900/20 rounded-ios-xl">
          <p className="text-xs text-red-600 dark:text-red-400 uppercase tracking-wide font-semibold mb-1">Overdue</p>
          <p className="text-2xl font-bold text-red-700 dark:text-red-300">{formatCurrency(overdueTotal)}</p>
        </div>
      </div>

      {/* Overdue alert */}
      {overdueTotal > 0 && (
        <div className="p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-900/30 rounded-ios-xl flex gap-3">
          <AlertTriangle className="w-5 h-5 text-red-600 dark:text-red-400 flex-shrink-0 mt-0.5" />
          <p className="text-sm text-red-700 dark:text-red-400">
            {rows.filter(r => r.daysPastDue > 0).length} invoice{rows.filter(r => r.daysPastDue > 0).length !== 1 ? 's are' : ' is'} overdue.
            Follow up with customers to collect {formatCurrency(overdueTotal)}.
          </p>
        </div>
      )}

      {/* Detailed table */}
      {rows.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No outstanding invoices"
          description="All sales are paid up"
        />
      ) : (
        <Card header={<CardHeader title="Outstanding Invoices" />}>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-ios-gray-3 dark:border-gray-700">
                  <th className="text-left py-2 pr-4 text-xs font-semibold text-gray-500 uppercase tracking-wide">Customer</th>
                  <th className="text-left py-2 px-4 text-xs font-semibold text-gray-500 uppercase tracking-wide hidden sm:table-cell">Invoice</th>
                  <th className="text-left py-2 px-4 text-xs font-semibold text-gray-500 uppercase tracking-wide hidden md:table-cell">Due Date</th>
                  <th className="text-center py-2 px-4 text-xs font-semibold text-gray-500 uppercase tracking-wide">Age</th>
                  <th className="text-right py-2 pl-4 text-xs font-semibold text-gray-500 uppercase tracking-wide">Outstanding</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ios-gray-2 dark:divide-gray-800">
                {rows.map(row => (
                  <tr
                    key={row.id}
                    className={`${row.daysPastDue > 30 ? 'bg-red-50/50 dark:bg-red-900/10' : ''} hover:bg-ios-gray-1 dark:hover:bg-gray-800/50 transition-colors`}
                  >
                    <td className="py-3 pr-4">
                      <p className="font-medium text-gray-900 dark:text-white">{row.customer?.name || '—'}</p>
                      {row.customer?.code && (
                        <p className="text-xs font-mono text-gray-500">{row.customer.code}</p>
                      )}
                    </td>
                    <td className="py-3 px-4 hidden sm:table-cell">
                      <p className="font-mono text-xs text-gray-700 dark:text-gray-300">{row.reference_number || '—'}</p>
                      <p className="text-xs text-gray-500">{formatDate(row.sale_date)}</p>
                    </td>
                    <td className="py-3 px-4 hidden md:table-cell text-sm text-gray-700 dark:text-gray-300">
                      {formatDate(row.dueDate)}
                    </td>
                    <td className="py-3 px-4 text-center">
                      <Badge variant={getBucketColor(row.bucket)}>{row.bucket}</Badge>
                    </td>
                    <td className="py-3 pl-4 text-right font-bold text-gray-900 dark:text-white">
                      {formatCurrency(row.outstanding)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  )
}
