import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Plus, Search, ShoppingCart, ArrowRight } from 'lucide-react'
import Card from '../../components/ui/Card'
import Button from '../../components/ui/Button'
import Badge from '../../components/ui/Badge'
import Loading from '../../components/ui/Loading'
import EmptyState from '../../components/ui/EmptyState'
import Input from '../../components/ui/Input'
import Select from '../../components/ui/Select'
import { supabase } from '../../lib/supabase'
import useToastStore from '../../store/toastStore'
import { formatCurrency, formatDate, formatRelativeDate } from '../../lib/utils'
import { PAYMENT_STATUS_LABELS, PAYMENT_STATUS_COLORS } from '../../lib/constants'
import { useDebounce } from '../../hooks'

const STATUS_OPTIONS = [
  { value: '', label: 'All Statuses' },
  { value: 'pending', label: 'Pending' },
  { value: 'partial', label: 'Partial' },
  { value: 'paid', label: 'Paid' },
  { value: 'overdue', label: 'Overdue' },
]

export default function SalesList() {
  const navigate = useNavigate()
  const { error: showError } = useToastStore()
  const [sales, setSales] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [filterStatus, setFilterStatus] = useState('')

  const debouncedSearch = useDebounce(search, 300)

  useEffect(() => {
    loadSales()
  }, [])

  const loadSales = async () => {
    try {
      setLoading(true)
      const { data, error } = await supabase
        .from('sales')
        .select(`
          *,
          customer:customers(name, code, island)
        `)
        .order('sale_date', { ascending: false })
      if (error) throw error
      setSales(data || [])
    } catch (err) {
      showError(err.message || 'Failed to load sales')
    } finally {
      setLoading(false)
    }
  }

  const filtered = sales.filter(s => {
    const matchSearch = !debouncedSearch ||
      s.reference_number?.toLowerCase().includes(debouncedSearch.toLowerCase()) ||
      s.customer?.name?.toLowerCase().includes(debouncedSearch.toLowerCase())
    const matchStatus = !filterStatus || s.payment_status === filterStatus
    return matchSearch && matchStatus
  })

  const totalRevenue = filtered.reduce((sum, s) => sum + (s.total_amount_mvr || 0), 0)
  const totalOutstanding = filtered
    .filter(s => s.payment_status !== 'paid')
    .reduce((sum, s) => sum + ((s.total_amount_mvr || 0) - (s.amount_paid_mvr || 0)), 0)

  if (loading) return <Loading fullScreen text="Loading sales..." />

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Sales</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            {sales.length} sale{sales.length !== 1 ? 's' : ''}
          </p>
        </div>
        <Button
          variant="primary"
          leftIcon={<Plus className="w-4 h-4" />}
          onClick={() => navigate('/sales/new')}
        >
          New Sale
        </Button>
      </div>

      {/* KPI */}
      {filtered.length > 0 && (
        <div className="grid grid-cols-2 gap-4">
          <div className="p-4 bg-green-50 dark:bg-green-900/20 rounded-ios-xl">
            <p className="text-xs text-green-600 dark:text-green-400 uppercase tracking-wide font-semibold mb-1">Revenue</p>
            <p className="text-xl font-bold text-green-800 dark:text-green-200">{formatCurrency(totalRevenue)}</p>
          </div>
          <div className="p-4 bg-orange-50 dark:bg-orange-900/20 rounded-ios-xl">
            <p className="text-xs text-orange-600 dark:text-orange-400 uppercase tracking-wide font-semibold mb-1">Outstanding</p>
            <p className="text-xl font-bold text-orange-800 dark:text-orange-200">{formatCurrency(totalOutstanding)}</p>
          </div>
        </div>
      )}

      {/* Filters */}
      <div className="flex gap-3">
        <div className="flex-1">
          <Input
            placeholder="Search by reference or customer..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            prefix={<Search className="w-4 h-4" />}
          />
        </div>
        <Select
          value={filterStatus}
          onChange={e => setFilterStatus(e.target.value)}
          options={STATUS_OPTIONS}
        />
      </div>

      {/* List */}
      {filtered.length === 0 ? (
        <EmptyState
          icon={ShoppingCart}
          title="No sales found"
          description={search || filterStatus ? 'Try different filters' : 'Record your first sale'}
          action={
            !search && !filterStatus && (
              <Button variant="primary" onClick={() => navigate('/sales/new')}>New Sale</Button>
            )
          }
        />
      ) : (
        <div className="space-y-3">
          {filtered.map(sale => (
            <Card
              key={sale.id}
              className="cursor-pointer hover:shadow-ios-lg transition-shadow"
              onClick={() => navigate(`/sales/${sale.id}`)}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4 min-w-0">
                  <div className="w-10 h-10 rounded-ios-lg bg-green-50 dark:bg-green-900/30 flex items-center justify-center flex-shrink-0">
                    <ShoppingCart className="w-5 h-5 text-green-600" />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      {sale.reference_number && (
                        <p className="font-mono font-semibold text-gray-900 dark:text-white">
                          {sale.reference_number}
                        </p>
                      )}
                      <Badge variant={PAYMENT_STATUS_COLORS[sale.payment_status] || 'gray'}>
                        {PAYMENT_STATUS_LABELS[sale.payment_status] || sale.payment_status}
                      </Badge>
                    </div>
                    <div className="flex items-center gap-2 mt-0.5 text-sm text-gray-500 dark:text-gray-400">
                      {sale.customer?.name && <span>{sale.customer.name}</span>}
                      <span>· {formatDate(sale.sale_date)}</span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-4 flex-shrink-0">
                  <div className="text-right hidden sm:block">
                    <p className="text-sm font-bold text-gray-900 dark:text-white">
                      {formatCurrency(sale.total_amount_mvr || 0)}
                    </p>
                    {sale.payment_status !== 'paid' && sale.amount_paid_mvr > 0 && (
                      <p className="text-xs text-gray-500">
                        Paid: {formatCurrency(sale.amount_paid_mvr)}
                      </p>
                    )}
                  </div>
                  <ArrowRight className="w-4 h-4 text-gray-400" />
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
