import { useState, useEffect } from 'react'
import { TrendingUp, TrendingDown, DollarSign } from 'lucide-react'
import Card, { CardHeader } from '../../components/ui/Card'
import Loading from '../../components/ui/Loading'
import Select from '../../components/ui/Select'
import { supabase } from '../../lib/supabase'
import useToastStore from '../../store/toastStore'
import { formatCurrency, formatCurrencyCompact } from '../../lib/utils'

const PERIOD_OPTIONS = [
  { value: 'this_month', label: 'This Month' },
  { value: 'last_month', label: 'Last Month' },
  { value: 'last_3', label: 'Last 3 Months' },
  { value: 'last_6', label: 'Last 6 Months' },
  { value: 'ytd', label: 'Year to Date' },
]

function getPeriodDates(period) {
  const now = new Date()
  const start = new Date()
  switch (period) {
    case 'this_month':
      start.setDate(1)
      break
    case 'last_month':
      start.setMonth(now.getMonth() - 1, 1)
      now.setDate(0)
      break
    case 'last_3':
      start.setMonth(now.getMonth() - 3, 1)
      break
    case 'last_6':
      start.setMonth(now.getMonth() - 6, 1)
      break
    case 'ytd':
      start.setMonth(0, 1)
      break
  }
  return {
    from: start.toISOString().split('T')[0],
    to: now.toISOString().split('T')[0],
  }
}

export default function PLReport() {
  const { error: showError } = useToastStore()
  const [period, setPeriod] = useState('this_month')
  const [loading, setLoading] = useState(true)
  const [data, setData] = useState({
    revenue: 0,
    cogs: 0,
    grossProfit: 0,
    grossMargin: 0,
    salesCount: 0,
    byProduct: [],
  })

  useEffect(() => {
    loadReport()
  }, [period])

  const loadReport = async () => {
    try {
      setLoading(true)
      const { from, to } = getPeriodDates(period)

      const { data: sales, error } = await supabase
        .from('sales')
        .select(`
          id,
          total_amount_mvr,
          sale_date,
          sale_items:sale_items(
            quantity,
            unit_price_mvr,
            total_price_mvr,
            sku:skus(sku_code, product_name),
            batch:inventory_batches(landed_cost_per_unit)
          )
        `)
        .gte('sale_date', from)
        .lte('sale_date', to)
        .neq('payment_status', 'cancelled')

      if (error) throw error

      let revenue = 0
      let cogs = 0
      const productMap = {}

      for (const sale of sales || []) {
        for (const item of sale.sale_items || []) {
          const lineRevenue = item.total_price_mvr || 0
          const lineCOGS = item.quantity * (item.batch?.landed_cost_per_unit || 0)
          revenue += lineRevenue
          cogs += lineCOGS

          const key = item.sku?.sku_code || 'Unknown'
          if (!productMap[key]) {
            productMap[key] = {
              name: item.sku?.product_name || '—',
              code: key,
              revenue: 0,
              cogs: 0,
              qty: 0,
            }
          }
          productMap[key].revenue += lineRevenue
          productMap[key].cogs += lineCOGS
          productMap[key].qty += item.quantity
        }
      }

      const grossProfit = revenue - cogs
      const grossMargin = revenue > 0 ? (grossProfit / revenue) * 100 : 0
      const byProduct = Object.values(productMap)
        .map(p => ({ ...p, margin: p.revenue > 0 ? ((p.revenue - p.cogs) / p.revenue) * 100 : 0 }))
        .sort((a, b) => b.revenue - a.revenue)

      setData({
        revenue,
        cogs,
        grossProfit,
        grossMargin,
        salesCount: (sales || []).length,
        byProduct,
      })
    } catch (err) {
      showError(err.message || 'Failed to load P&L report')
    } finally {
      setLoading(false)
    }
  }

  if (loading) return <Loading fullScreen text="Calculating P&L..." />

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Profit & Loss</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            {data.salesCount} sale{data.salesCount !== 1 ? 's' : ''} in period
          </p>
        </div>
        <Select
          value={period}
          onChange={e => setPeriod(e.target.value)}
          options={PERIOD_OPTIONS}
        />
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <MetricCard
          label="Revenue"
          value={formatCurrency(data.revenue)}
          icon={DollarSign}
          color="green"
        />
        <MetricCard
          label="Cost of Goods"
          value={formatCurrency(data.cogs)}
          icon={TrendingDown}
          color="red"
        />
        <MetricCard
          label="Gross Profit"
          value={formatCurrency(data.grossProfit)}
          sub={`${data.grossMargin.toFixed(1)}% margin`}
          icon={TrendingUp}
          color={data.grossMargin >= 30 ? 'green' : data.grossMargin >= 15 ? 'orange' : 'red'}
        />
      </div>

      {/* Waterfall summary */}
      <Card header={<CardHeader title="P&L Summary" />}>
        <div className="space-y-2">
          <PLRow label="Revenue" value={data.revenue} positive />
          <PLRow label="Cost of Goods Sold" value={-data.cogs} negative />
          <div className="border-t border-ios-gray-3 dark:border-gray-700 pt-2 mt-2">
            <PLRow
              label="Gross Profit"
              value={data.grossProfit}
              positive={data.grossProfit >= 0}
              negative={data.grossProfit < 0}
              bold
              sub={`${data.grossMargin.toFixed(1)}%`}
            />
          </div>
        </div>
      </Card>

      {/* By Product */}
      {data.byProduct.length > 0 && (
        <Card header={<CardHeader title="Revenue by Product" subtitle="Sorted by revenue" />}>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-ios-gray-3 dark:border-gray-700">
                  <th className="text-left py-2 pr-4 text-xs font-semibold text-gray-500 uppercase tracking-wide">Product</th>
                  <th className="text-right py-2 px-4 text-xs font-semibold text-gray-500 uppercase tracking-wide">Qty</th>
                  <th className="text-right py-2 px-4 text-xs font-semibold text-gray-500 uppercase tracking-wide">Revenue</th>
                  <th className="text-right py-2 px-4 text-xs font-semibold text-gray-500 uppercase tracking-wide hidden md:table-cell">COGS</th>
                  <th className="text-right py-2 pl-4 text-xs font-semibold text-gray-500 uppercase tracking-wide">Margin</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ios-gray-2 dark:divide-gray-800">
                {data.byProduct.map(p => (
                  <tr key={p.code}>
                    <td className="py-3 pr-4">
                      <p className="font-medium text-gray-900 dark:text-white">{p.name}</p>
                      <p className="text-xs font-mono text-gray-500">{p.code}</p>
                    </td>
                    <td className="py-3 px-4 text-right font-mono">{p.qty}</td>
                    <td className="py-3 px-4 text-right font-semibold">{formatCurrency(p.revenue)}</td>
                    <td className="py-3 px-4 text-right hidden md:table-cell text-gray-600 dark:text-gray-400">{formatCurrency(p.cogs)}</td>
                    <td className="py-3 pl-4 text-right">
                      <span className={`font-semibold ${p.margin >= 30 ? 'text-green-600' : p.margin >= 15 ? 'text-orange-500' : 'text-red-500'}`}>
                        {p.margin.toFixed(1)}%
                      </span>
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

function MetricCard({ label, value, sub, icon: Icon, color }) {
  const colorMap = {
    green: 'bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-300',
    red: 'bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-300',
    orange: 'bg-orange-50 dark:bg-orange-900/20 text-orange-700 dark:text-orange-300',
  }
  return (
    <div className={`p-4 rounded-ios-xl ${colorMap[color]}`}>
      <div className="flex items-center gap-2 mb-2 opacity-70">
        <Icon className="w-4 h-4" />
        <p className="text-xs font-semibold uppercase tracking-wide">{label}</p>
      </div>
      <p className="text-2xl font-bold">{value}</p>
      {sub && <p className="text-sm mt-0.5 opacity-70">{sub}</p>}
    </div>
  )
}

function PLRow({ label, value, positive, negative, bold, sub }) {
  const isPositive = value >= 0
  return (
    <div className={`flex justify-between items-center py-2 ${bold ? 'font-bold text-base' : 'text-sm'}`}>
      <div>
        <span className="text-gray-700 dark:text-gray-300">{label}</span>
        {sub && <span className="ml-2 text-xs text-gray-500">({sub})</span>}
      </div>
      <span className={
        positive && isPositive ? 'text-green-600 dark:text-green-400' :
        negative && !isPositive ? 'text-red-500 dark:text-red-400' :
        'text-gray-900 dark:text-white'
      }>
        {value < 0 ? `(${formatCurrency(Math.abs(value))})` : formatCurrency(value)}
      </span>
    </div>
  )
}
