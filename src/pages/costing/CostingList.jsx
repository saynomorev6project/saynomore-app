import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Plus, Ship, Search, ArrowRight } from 'lucide-react'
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
import { SHIPMENT_STATUS_LABELS, SHIPMENT_STATUS_COLORS } from '../../lib/constants'
import { useDebounce } from '../../hooks'

const STATUS_OPTIONS = [
  { value: '', label: 'All Statuses' },
  { value: 'draft', label: 'Draft' },
  { value: 'ordered', label: 'Ordered' },
  { value: 'in_transit', label: 'In Transit' },
  { value: 'port_arrived', label: 'Port Arrived' },
  { value: 'customs_clearance', label: 'Customs Clearance' },
  { value: 'cleared', label: 'Cleared' },
  { value: 'delivered', label: 'Delivered' },
  { value: 'cancelled', label: 'Cancelled' },
]

export default function CostingList() {
  const navigate = useNavigate()
  const { error: showError } = useToastStore()
  const [shipments, setShipments] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [filterStatus, setFilterStatus] = useState('')

  const debouncedSearch = useDebounce(search, 300)

  useEffect(() => {
    loadShipments()
  }, [])

  const loadShipments = async () => {
    try {
      setLoading(true)
      const { data, error } = await supabase
        .from('shipments')
        .select(`
          *,
          supplier:suppliers(name, code)
        `)
        .order('created_at', { ascending: false })
      if (error) throw error
      setShipments(data || [])
    } catch (err) {
      showError(err.message || 'Failed to load shipments')
    } finally {
      setLoading(false)
    }
  }

  const filtered = shipments.filter(s => {
    const matchSearch = !debouncedSearch ||
      s.reference_number?.toLowerCase().includes(debouncedSearch.toLowerCase()) ||
      s.supplier?.name?.toLowerCase().includes(debouncedSearch.toLowerCase()) ||
      s.supplier_invoice_number?.toLowerCase().includes(debouncedSearch.toLowerCase())
    const matchStatus = !filterStatus || s.status === filterStatus
    return matchSearch && matchStatus
  })

  const totalValue = filtered.reduce((sum, s) =>
    sum + (s.total_supplier_cost_mvr || 0) + (s.total_freight_cost_mvr || 0) +
    (s.total_clearing_cost_mvr || 0) + (s.total_last_mile_cost_mvr || 0), 0
  )

  if (loading) return <Loading fullScreen text="Loading shipments..." />

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Import Costing</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            {shipments.length} shipment{shipments.length !== 1 ? 's' : ''}
            {filtered.length < shipments.length && ` · ${filtered.length} shown`}
          </p>
        </div>
        <Button
          variant="primary"
          leftIcon={<Plus className="w-4 h-4" />}
          onClick={() => navigate('/costing/new')}
        >
          New Shipment
        </Button>
      </div>

      {/* Summary bar */}
      {filtered.length > 0 && (
        <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-ios-xl border border-blue-100 dark:border-blue-900/30">
          <div className="flex items-center justify-between text-sm">
            <span className="text-blue-700 dark:text-blue-300 font-medium">
              Total landed value ({filtered.length} shipments)
            </span>
            <span className="text-blue-900 dark:text-blue-200 font-bold text-lg">
              {formatCurrency(totalValue)}
            </span>
          </div>
        </div>
      )}

      {/* Filters */}
      <div className="flex gap-3">
        <div className="flex-1">
          <Input
            placeholder="Search by ref, supplier, or invoice..."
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
          icon={Ship}
          title="No shipments found"
          description={search || filterStatus ? 'Try different filters' : 'Create your first shipment to start tracking landed costs'}
          action={
            !search && !filterStatus && (
              <Button variant="primary" onClick={() => navigate('/costing/new')}>
                Create Shipment
              </Button>
            )
          }
        />
      ) : (
        <div className="space-y-3">
          {filtered.map(shipment => {
            const totalLanded = (shipment.total_supplier_cost_mvr || 0) +
              (shipment.total_freight_cost_mvr || 0) +
              (shipment.total_clearing_cost_mvr || 0) +
              (shipment.total_last_mile_cost_mvr || 0)

            return (
              <Card
                key={shipment.id}
                className="cursor-pointer hover:shadow-ios-lg transition-shadow"
                onClick={() => navigate(`/costing/${shipment.id}`)}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4 min-w-0">
                    <div className="w-10 h-10 rounded-ios-lg bg-blue-50 dark:bg-blue-900/30 flex items-center justify-center flex-shrink-0">
                      <Ship className="w-5 h-5 text-ios-blue" />
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <p className="font-mono font-semibold text-gray-900 dark:text-white">
                          {shipment.reference_number}
                        </p>
                        <Badge variant={SHIPMENT_STATUS_COLORS[shipment.status] || 'gray'}>
                          {SHIPMENT_STATUS_LABELS[shipment.status] || shipment.status}
                        </Badge>
                      </div>
                      <div className="flex items-center gap-2 mt-0.5 text-sm text-gray-500 dark:text-gray-400 flex-wrap">
                        {shipment.supplier?.name && <span>{shipment.supplier.name}</span>}
                        <span>· {formatDate(shipment.shipment_date)}</span>
                        <span>· {formatRelativeDate(shipment.created_at)}</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-4 flex-shrink-0">
                    <div className="text-right hidden sm:block">
                      <p className="text-sm font-bold text-gray-900 dark:text-white">
                        {formatCurrency(totalLanded)}
                      </p>
                      <p className="text-xs text-gray-500">Total landed</p>
                    </div>
                    <ArrowRight className="w-4 h-4 text-gray-400" />
                  </div>
                </div>
              </Card>
            )
          })}
        </div>
      )}
    </div>
  )
}
