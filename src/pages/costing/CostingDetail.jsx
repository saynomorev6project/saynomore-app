import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { ArrowLeft, Ship, Package, CheckCircle, XCircle } from 'lucide-react'
import Card, { CardHeader } from '../../components/ui/Card'
import Button from '../../components/ui/Button'
import Badge from '../../components/ui/Badge'
import Loading from '../../components/ui/Loading'
import { supabase } from '../../lib/supabase'
import useToastStore from '../../store/toastStore'
import { formatCurrency, formatDate } from '../../lib/utils'
import { SHIPMENT_STATUS_LABELS, SHIPMENT_STATUS_COLORS, SHIPMENT_STATUS } from '../../lib/constants'
import useAuthStore from '../../store/authStore'

const STATUS_TRANSITIONS = {
  draft: ['ordered', 'cancelled'],
  ordered: ['in_transit', 'cancelled'],
  in_transit: ['port_arrived', 'cancelled'],
  port_arrived: ['customs_clearance'],
  customs_clearance: ['cleared'],
  cleared: ['delivered'],
  delivered: [],
  cancelled: [],
}

export default function CostingDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { success, error: showError } = useToastStore()
  const { hasPermission } = useAuthStore()
  const canApprove = hasPermission('approve_shipments')

  const [shipment, setShipment] = useState(null)
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [updatingStatus, setUpdatingStatus] = useState(false)

  useEffect(() => {
    loadShipment()
  }, [id])

  const loadShipment = async () => {
    try {
      setLoading(true)
      const [{ data: s, error: sErr }, { data: i, error: iErr }] = await Promise.all([
        supabase
          .from('shipments')
          .select('*, supplier:suppliers(name, code, origin_country)')
          .eq('id', id)
          .single(),
        supabase
          .from('shipment_items')
          .select('*, sku:skus(sku_code, product_name, brand)')
          .eq('shipment_id', id)
          .order('id'),
      ])
      if (sErr) throw sErr
      if (iErr) throw iErr
      setShipment(s)
      setItems(i || [])
    } catch (err) {
      showError(err.message || 'Failed to load shipment')
    } finally {
      setLoading(false)
    }
  }

  const updateStatus = async (newStatus) => {
    try {
      setUpdatingStatus(true)
      const { error } = await supabase
        .from('shipments')
        .update({ status: newStatus, updated_at: new Date().toISOString() })
        .eq('id', id)
      if (error) throw error
      success(`Status updated to ${SHIPMENT_STATUS_LABELS[newStatus]}`)
      loadShipment()
    } catch (err) {
      showError(err.message || 'Failed to update status')
    } finally {
      setUpdatingStatus(false)
    }
  }

  if (loading) return <Loading fullScreen text="Loading shipment..." />
  if (!shipment) return null

  const totalLanded =
    (shipment.total_supplier_cost_mvr || 0) +
    (shipment.total_freight_cost_mvr || 0) +
    (shipment.total_clearing_cost_mvr || 0) +
    (shipment.total_last_mile_cost_mvr || 0)

  const nextStatuses = STATUS_TRANSITIONS[shipment.status] || []

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div className="flex items-center gap-3">
          <Button
            variant="ghost"
            leftIcon={<ArrowLeft className="w-4 h-4" />}
            onClick={() => navigate('/costing')}
          >
            Back
          </Button>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white font-mono">
                {shipment.reference_number}
              </h1>
              <Badge variant={SHIPMENT_STATUS_COLORS[shipment.status] || 'gray'}>
                {SHIPMENT_STATUS_LABELS[shipment.status] || shipment.status}
              </Badge>
            </div>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">
              {shipment.supplier?.name} · {formatDate(shipment.shipment_date)}
            </p>
          </div>
        </div>

        {/* Status actions */}
        {nextStatuses.length > 0 && (
          <div className="flex gap-2 flex-wrap">
            {nextStatuses.map(ns => (
              <Button
                key={ns}
                variant={ns === 'cancelled' ? 'danger' : 'primary'}
                size="sm"
                leftIcon={ns === 'cancelled' ? <XCircle className="w-4 h-4" /> : <CheckCircle className="w-4 h-4" />}
                onClick={() => updateStatus(ns)}
                loading={updatingStatus}
              >
                {ns === 'cancelled' ? 'Cancel' : `→ ${SHIPMENT_STATUS_LABELS[ns]}`}
              </Button>
            ))}
          </div>
        )}
      </div>

      {/* Cost Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <CostCard label="Supplier Cost" value={shipment.total_supplier_cost_mvr || 0} color="blue" />
        <CostCard label="Freight" value={shipment.total_freight_cost_mvr || 0} color="orange" />
        <CostCard label="Clearing" value={shipment.total_clearing_cost_mvr || 0} color="purple" />
        <CostCard label="Last Mile" value={shipment.total_last_mile_cost_mvr || 0} color="green" />
      </div>

      {/* Total */}
      <div className="p-4 bg-gray-900 dark:bg-white rounded-ios-xl">
        <div className="flex items-center justify-between">
          <p className="font-semibold text-white dark:text-gray-900">Total Landed Cost</p>
          <p className="text-2xl font-bold text-white dark:text-gray-900">
            {formatCurrency(totalLanded)}
          </p>
        </div>
        {shipment.exchange_rate_to_mvr && (
          <p className="text-sm text-gray-400 dark:text-gray-600 mt-1">
            Rate: 1 {shipment.supplier_invoice_currency} = MVR {shipment.exchange_rate_to_mvr}
          </p>
        )}
      </div>

      {/* Shipment Info */}
      <Card
        header={<CardHeader title="Shipment Details" />}
      >
        <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-3">
          <InfoRow label="Reference" value={shipment.reference_number} mono />
          <InfoRow label="Invoice Number" value={shipment.supplier_invoice_number || '—'} />
          <InfoRow label="Supplier" value={shipment.supplier?.name || '—'} />
          <InfoRow label="Shipment Date" value={formatDate(shipment.shipment_date)} />
          <InfoRow label="Currency" value={shipment.supplier_invoice_currency} />
          <InfoRow label="Exchange Rate" value={`MVR ${shipment.exchange_rate_to_mvr}`} />
          {shipment.notes && (
            <div className="sm:col-span-2">
              <InfoRow label="Notes" value={shipment.notes} />
            </div>
          )}
        </dl>
      </Card>

      {/* Line Items */}
      <Card
        header={<CardHeader title="Products" subtitle={`${items.length} item${items.length !== 1 ? 's' : ''}`} />}
      >
        {items.length === 0 ? (
          <p className="text-sm text-gray-500 dark:text-gray-400 py-4 text-center">No line items</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-ios-gray-3 dark:border-gray-700">
                  <th className="text-left py-2 pr-4 text-xs font-semibold text-gray-500 uppercase tracking-wide">SKU</th>
                  <th className="text-right py-2 px-4 text-xs font-semibold text-gray-500 uppercase tracking-wide">Packs</th>
                  <th className="text-right py-2 px-4 text-xs font-semibold text-gray-500 uppercase tracking-wide">Supplier Cost</th>
                  <th className="text-right py-2 px-4 text-xs font-semibold text-gray-500 uppercase tracking-wide">Freight</th>
                  <th className="text-right py-2 pl-4 text-xs font-semibold text-gray-500 uppercase tracking-wide">Clearing</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ios-gray-2 dark:divide-gray-800">
                {items.map(item => (
                  <tr key={item.id}>
                    <td className="py-3 pr-4">
                      <p className="font-medium text-gray-900 dark:text-white">
                        {item.sku?.product_name || '—'}
                      </p>
                      <p className="text-xs text-gray-500 font-mono">{item.sku?.sku_code}</p>
                    </td>
                    <td className="py-3 px-4 text-right font-mono">{item.packs_ordered}</td>
                    <td className="py-3 px-4 text-right">
                      {item.supplier_cost_per_carton
                        ? `${shipment.supplier_invoice_currency} ${item.supplier_cost_per_carton}`
                        : '—'}
                    </td>
                    <td className="py-3 px-4 text-right">{formatCurrency(item.freight_cost_mvr || 0)}</td>
                    <td className="py-3 pl-4 text-right">{formatCurrency(item.clearing_cost_mvr || 0)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  )
}

function CostCard({ label, value, color }) {
  const colorMap = {
    blue: 'bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300',
    orange: 'bg-orange-50 dark:bg-orange-900/20 text-orange-700 dark:text-orange-300',
    purple: 'bg-purple-50 dark:bg-purple-900/20 text-purple-700 dark:text-purple-300',
    green: 'bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-300',
  }
  return (
    <div className={`p-4 rounded-ios-xl ${colorMap[color]}`}>
      <p className="text-xs font-semibold uppercase tracking-wide opacity-70 mb-1">{label}</p>
      <p className="text-lg font-bold">{formatCurrency(value)}</p>
    </div>
  )
}

function InfoRow({ label, value, mono }) {
  return (
    <div>
      <dt className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide">{label}</dt>
      <dd className={`mt-0.5 text-sm text-gray-900 dark:text-white ${mono ? 'font-mono' : ''}`}>{value}</dd>
    </div>
  )
}
