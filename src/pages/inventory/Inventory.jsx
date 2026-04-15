import { useState, useEffect } from 'react'
import { Search, Warehouse, AlertTriangle, TrendingDown } from 'lucide-react'
import Card, { CardHeader } from '../../components/ui/Card'
import Button from '../../components/ui/Button'
import Badge from '../../components/ui/Badge'
import Loading from '../../components/ui/Loading'
import EmptyState from '../../components/ui/EmptyState'
import Input from '../../components/ui/Input'
import Select from '../../components/ui/Select'
import { supabase } from '../../lib/supabase'
import useToastStore from '../../store/toastStore'
import { formatCurrency, formatDate } from '../../lib/utils'
import { STOCK_LEVELS } from '../../lib/constants'
import { useDebounce } from '../../hooks'

const GODOWN_FILTER_ALL = ''

export default function Inventory() {
  const { error: showError } = useToastStore()
  const [batches, setBatches] = useState([])
  const [godowns, setGodowns] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [filterGodown, setFilterGodown] = useState(GODOWN_FILTER_ALL)
  const [filterLevel, setFilterLevel] = useState('')

  const debouncedSearch = useDebounce(search, 300)

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    try {
      setLoading(true)
      const [{ data: b, error: bErr }, { data: g, error: gErr }] = await Promise.all([
        supabase
          .from('inventory_batches')
          .select(`
            *,
            sku:skus(sku_code, product_name, brand, category),
            godown:godowns(name, code)
          `)
          .order('quantity_available', { ascending: true }),
        supabase
          .from('godowns')
          .select('id, name, code')
          .eq('is_active', true)
          .order('name'),
      ])
      if (bErr) throw bErr
      if (gErr) throw gErr
      setBatches(b || [])
      setGodowns(g || [])
    } catch (err) {
      showError(err.message || 'Failed to load inventory')
    } finally {
      setLoading(false)
    }
  }

  const filtered = batches.filter(b => {
    const matchSearch = !debouncedSearch ||
      b.sku?.product_name?.toLowerCase().includes(debouncedSearch.toLowerCase()) ||
      b.sku?.sku_code?.toLowerCase().includes(debouncedSearch.toLowerCase()) ||
      b.batch_code?.toLowerCase().includes(debouncedSearch.toLowerCase())
    const matchGodown = !filterGodown || b.godown_id === filterGodown
    const matchLevel = !filterLevel ||
      (filterLevel === 'out' && b.quantity_available <= 0) ||
      (filterLevel === 'critical' && b.quantity_available > 0 && b.quantity_available <= STOCK_LEVELS.LOW_STOCK) ||
      (filterLevel === 'low' && b.quantity_available > STOCK_LEVELS.LOW_STOCK && b.quantity_available <= STOCK_LEVELS.REORDER_LEVEL)
    return matchSearch && matchGodown && matchLevel
  })

  const totalValue = filtered.reduce((sum, b) =>
    sum + (b.quantity_available * (b.landed_cost_per_unit || 0)), 0
  )
  const lowStockCount = filtered.filter(b => b.quantity_available <= STOCK_LEVELS.REORDER_LEVEL && b.quantity_available > 0).length
  const outOfStockCount = filtered.filter(b => b.quantity_available <= 0).length

  const getStockStatus = (qty) => {
    if (qty <= 0) return { label: 'Out', color: 'red' }
    if (qty <= STOCK_LEVELS.LOW_STOCK) return { label: 'Critical', color: 'red' }
    if (qty <= STOCK_LEVELS.REORDER_LEVEL) return { label: 'Low', color: 'orange' }
    return { label: 'OK', color: 'green' }
  }

  const godownOptions = [
    { value: '', label: 'All Godowns' },
    ...godowns.map(g => ({ value: g.id, label: `${g.name} (${g.code})` })),
  ]

  if (loading) return <Loading fullScreen text="Loading inventory..." />

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Inventory</h1>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
          {batches.length} batch{batches.length !== 1 ? 'es' : ''} across {godowns.length} godown{godowns.length !== 1 ? 's' : ''}
        </p>
      </div>

      {/* KPI row */}
      <div className="grid grid-cols-3 gap-4">
        <div className="p-4 bg-white dark:bg-gray-900 border border-ios-gray-3 dark:border-gray-700 rounded-ios-xl text-center">
          <p className="text-2xl font-bold text-gray-900 dark:text-white">{formatCurrency(totalValue)}</p>
          <p className="text-xs text-gray-500 mt-1 uppercase tracking-wide">Stock Value</p>
        </div>
        <div className="p-4 bg-orange-50 dark:bg-orange-900/20 rounded-ios-xl text-center">
          <p className="text-2xl font-bold text-orange-700 dark:text-orange-300">{lowStockCount}</p>
          <p className="text-xs text-orange-600 dark:text-orange-400 mt-1 uppercase tracking-wide">Low Stock</p>
        </div>
        <div className="p-4 bg-red-50 dark:bg-red-900/20 rounded-ios-xl text-center">
          <p className="text-2xl font-bold text-red-700 dark:text-red-300">{outOfStockCount}</p>
          <p className="text-xs text-red-600 dark:text-red-400 mt-1 uppercase tracking-wide">Out of Stock</p>
        </div>
      </div>

      {/* Alert banner */}
      {(lowStockCount > 0 || outOfStockCount > 0) && (
        <div className="p-4 bg-orange-50 dark:bg-orange-900/20 border border-orange-200 dark:border-orange-900/30 rounded-ios-xl flex gap-3">
          <AlertTriangle className="w-5 h-5 text-orange-600 dark:text-orange-400 flex-shrink-0 mt-0.5" />
          <div className="text-sm text-orange-700 dark:text-orange-400">
            {outOfStockCount > 0 && <p><strong>{outOfStockCount}</strong> item{outOfStockCount !== 1 ? 's' : ''} out of stock.</p>}
            {lowStockCount > 0 && <p><strong>{lowStockCount}</strong> item{lowStockCount !== 1 ? 's' : ''} below reorder level.</p>}
          </div>
        </div>
      )}

      {/* Filters */}
      <div className="flex gap-3 flex-wrap">
        <div className="flex-1 min-w-48">
          <Input
            placeholder="Search SKU, batch, or product..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            prefix={<Search className="w-4 h-4" />}
          />
        </div>
        <Select
          value={filterGodown}
          onChange={e => setFilterGodown(e.target.value)}
          options={godownOptions}
        />
        <Select
          value={filterLevel}
          onChange={e => setFilterLevel(e.target.value)}
          options={[
            { value: '', label: 'All Levels' },
            { value: 'out', label: 'Out of Stock' },
            { value: 'critical', label: 'Critical (≤10)' },
            { value: 'low', label: 'Low (≤20)' },
          ]}
        />
      </div>

      {/* Table */}
      {filtered.length === 0 ? (
        <EmptyState
          icon={Warehouse}
          title="No inventory found"
          description={search || filterGodown || filterLevel ? 'Try different filters' : 'No stock batches recorded yet'}
        />
      ) : (
        <Card>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-ios-gray-3 dark:border-gray-700">
                  <th className="text-left py-3 pr-4 text-xs font-semibold text-gray-500 uppercase tracking-wide">Product</th>
                  <th className="text-left py-3 px-4 text-xs font-semibold text-gray-500 uppercase tracking-wide hidden sm:table-cell">Batch</th>
                  <th className="text-left py-3 px-4 text-xs font-semibold text-gray-500 uppercase tracking-wide hidden md:table-cell">Godown</th>
                  <th className="text-right py-3 px-4 text-xs font-semibold text-gray-500 uppercase tracking-wide">Qty</th>
                  <th className="text-right py-3 px-4 text-xs font-semibold text-gray-500 uppercase tracking-wide hidden lg:table-cell">Landed Cost</th>
                  <th className="text-right py-3 pl-4 text-xs font-semibold text-gray-500 uppercase tracking-wide">Value</th>
                  <th className="text-center py-3 pl-4 text-xs font-semibold text-gray-500 uppercase tracking-wide">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ios-gray-2 dark:divide-gray-800">
                {filtered.map(batch => {
                  const stock = getStockStatus(batch.quantity_available)
                  const value = batch.quantity_available * (batch.landed_cost_per_unit || 0)
                  return (
                    <tr key={batch.id} className="hover:bg-ios-gray-1 dark:hover:bg-gray-800/50 transition-colors">
                      <td className="py-3 pr-4">
                        <p className="font-medium text-gray-900 dark:text-white">{batch.sku?.product_name || '—'}</p>
                        <p className="text-xs font-mono text-gray-500">{batch.sku?.sku_code}</p>
                      </td>
                      <td className="py-3 px-4 hidden sm:table-cell">
                        <p className="font-mono text-xs text-gray-700 dark:text-gray-300">{batch.batch_code || '—'}</p>
                        {batch.received_date && (
                          <p className="text-xs text-gray-500">{formatDate(batch.received_date)}</p>
                        )}
                      </td>
                      <td className="py-3 px-4 hidden md:table-cell text-sm text-gray-700 dark:text-gray-300">
                        {batch.godown?.name || '—'}
                      </td>
                      <td className="py-3 px-4 text-right font-mono font-semibold">
                        {batch.quantity_available}
                      </td>
                      <td className="py-3 px-4 text-right hidden lg:table-cell text-gray-700 dark:text-gray-300">
                        {batch.landed_cost_per_unit ? formatCurrency(batch.landed_cost_per_unit) : '—'}
                      </td>
                      <td className="py-3 pl-4 text-right font-semibold text-gray-900 dark:text-white">
                        {formatCurrency(value)}
                      </td>
                      <td className="py-3 pl-4 text-center">
                        <Badge variant={stock.color}>{stock.label}</Badge>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  )
}
