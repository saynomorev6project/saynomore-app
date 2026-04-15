import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { ArrowLeft, DollarSign, CheckCircle } from 'lucide-react'
import Card, { CardHeader } from '../../components/ui/Card'
import Button from '../../components/ui/Button'
import Badge from '../../components/ui/Badge'
import Loading from '../../components/ui/Loading'
import Modal from '../../components/ui/Modal'
import Input from '../../components/ui/Input'
import Select from '../../components/ui/Select'
import { supabase } from '../../lib/supabase'
import useToastStore from '../../store/toastStore'
import { formatCurrency, formatDate } from '../../lib/utils'
import { PAYMENT_STATUS_LABELS, PAYMENT_STATUS_COLORS, PAYMENT_METHOD_OPTIONS } from '../../lib/constants'

export default function SaleDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { success, error: showError } = useToastStore()

  const [sale, setSale] = useState(null)
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [showPaymentModal, setShowPaymentModal] = useState(false)
  const [paymentAmount, setPaymentAmount] = useState('')
  const [paymentMethod, setPaymentMethod] = useState('cash')
  const [savingPayment, setSavingPayment] = useState(false)

  useEffect(() => {
    loadSale()
  }, [id])

  const loadSale = async () => {
    try {
      setLoading(true)
      const [{ data: s, error: sErr }, { data: i, error: iErr }] = await Promise.all([
        supabase
          .from('sales')
          .select('*, customer:customers(name, code, island, credit_limit_mvr, contact_phone)')
          .eq('id', id)
          .single(),
        supabase
          .from('sale_items')
          .select('*, sku:skus(sku_code, product_name)')
          .eq('sale_id', id),
      ])
      if (sErr) throw sErr
      if (iErr) throw iErr
      setSale(s)
      setItems(i || [])
      setPaymentAmount(String((s?.total_amount_mvr || 0) - (s?.amount_paid_mvr || 0)))
    } catch (err) {
      showError(err.message || 'Failed to load sale')
    } finally {
      setLoading(false)
    }
  }

  const handleRecordPayment = async () => {
    const amount = parseFloat(paymentAmount)
    if (!amount || amount <= 0) return showError('Enter a valid payment amount')

    const outstanding = (sale.total_amount_mvr || 0) - (sale.amount_paid_mvr || 0)
    if (amount > outstanding + 0.01) return showError(`Maximum outstanding is ${formatCurrency(outstanding)}`)

    try {
      setSavingPayment(true)
      const newPaid = (sale.amount_paid_mvr || 0) + amount
      const newStatus = newPaid >= sale.total_amount_mvr - 0.01 ? 'paid' : 'partial'

      const { error } = await supabase
        .from('sales')
        .update({
          amount_paid_mvr: newPaid,
          payment_status: newStatus,
          updated_at: new Date().toISOString(),
        })
        .eq('id', id)
      if (error) throw error

      success(`Payment of ${formatCurrency(amount)} recorded`)
      setShowPaymentModal(false)
      loadSale()
    } catch (err) {
      showError(err.message || 'Failed to record payment')
    } finally {
      setSavingPayment(false)
    }
  }

  if (loading) return <Loading fullScreen text="Loading sale..." />
  if (!sale) return null

  const outstanding = (sale.total_amount_mvr || 0) - (sale.amount_paid_mvr || 0)

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div className="flex items-center gap-3">
          <Button variant="ghost" leftIcon={<ArrowLeft className="w-4 h-4" />} onClick={() => navigate('/sales')}>
            Back
          </Button>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-bold text-gray-900 dark:text-white font-mono">
                {sale.reference_number || 'Sale'}
              </h1>
              <Badge variant={PAYMENT_STATUS_COLORS[sale.payment_status] || 'gray'}>
                {PAYMENT_STATUS_LABELS[sale.payment_status] || sale.payment_status}
              </Badge>
            </div>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">
              {sale.customer?.name} · {formatDate(sale.sale_date)}
            </p>
          </div>
        </div>

        {sale.payment_status !== 'paid' && (
          <Button
            variant="primary"
            leftIcon={<DollarSign className="w-4 h-4" />}
            onClick={() => setShowPaymentModal(true)}
          >
            Record Payment
          </Button>
        )}
      </div>

      {/* Payment status bar */}
      <div className="p-4 rounded-ios-xl bg-white dark:bg-gray-900 border border-ios-gray-3 dark:border-gray-700">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
            {formatCurrency(sale.amount_paid_mvr || 0)} paid of {formatCurrency(sale.total_amount_mvr || 0)}
          </span>
          {outstanding > 0 && (
            <span className="text-sm text-orange-600 dark:text-orange-400 font-semibold">
              {formatCurrency(outstanding)} outstanding
            </span>
          )}
        </div>
        <div className="h-2 bg-ios-gray-2 dark:bg-gray-700 rounded-full overflow-hidden">
          <div
            className="h-full bg-ios-green rounded-full transition-all"
            style={{ width: `${Math.min(100, ((sale.amount_paid_mvr || 0) / (sale.total_amount_mvr || 1)) * 100)}%` }}
          />
        </div>
      </div>

      {/* Details */}
      <Card header={<CardHeader title="Sale Details" />}>
        <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-3">
          <InfoRow label="Customer" value={sale.customer?.name} />
          <InfoRow label="Island" value={sale.customer?.island || '—'} />
          <InfoRow label="Sale Date" value={formatDate(sale.sale_date)} />
          <InfoRow label="Payment Method" value={sale.payment_method || '—'} />
          <InfoRow label="Total Amount" value={formatCurrency(sale.total_amount_mvr || 0)} />
          <InfoRow label="Amount Paid" value={formatCurrency(sale.amount_paid_mvr || 0)} />
          {sale.notes && (
            <div className="sm:col-span-2">
              <InfoRow label="Notes" value={sale.notes} />
            </div>
          )}
        </dl>
      </Card>

      {/* Line Items */}
      <Card header={<CardHeader title="Items" subtitle={`${items.length} line item${items.length !== 1 ? 's' : ''}`} />}>
        {items.length === 0 ? (
          <p className="text-sm text-gray-500 text-center py-4">No items</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-ios-gray-3 dark:border-gray-700">
                  <th className="text-left py-2 pr-4 text-xs font-semibold text-gray-500 uppercase tracking-wide">Product</th>
                  <th className="text-right py-2 px-4 text-xs font-semibold text-gray-500 uppercase tracking-wide">Qty</th>
                  <th className="text-right py-2 px-4 text-xs font-semibold text-gray-500 uppercase tracking-wide">Unit Price</th>
                  <th className="text-right py-2 pl-4 text-xs font-semibold text-gray-500 uppercase tracking-wide">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ios-gray-2 dark:divide-gray-800">
                {items.map(item => (
                  <tr key={item.id}>
                    <td className="py-3 pr-4">
                      <p className="font-medium text-gray-900 dark:text-white">{item.sku?.product_name || '—'}</p>
                      <p className="text-xs font-mono text-gray-500">{item.sku?.sku_code}</p>
                    </td>
                    <td className="py-3 px-4 text-right font-mono">{item.quantity}</td>
                    <td className="py-3 px-4 text-right">{formatCurrency(item.unit_price_mvr || 0)}</td>
                    <td className="py-3 pl-4 text-right font-semibold">{formatCurrency(item.total_price_mvr || 0)}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="border-t border-ios-gray-3 dark:border-gray-700">
                  <td colSpan="3" className="pt-3 pr-4 text-right font-bold text-gray-900 dark:text-white">Total</td>
                  <td className="pt-3 pl-4 text-right text-lg font-bold text-gray-900 dark:text-white">
                    {formatCurrency(sale.total_amount_mvr || 0)}
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
        )}
      </Card>

      {/* Payment Modal */}
      <Modal
        isOpen={showPaymentModal}
        onClose={() => setShowPaymentModal(false)}
        title="Record Payment"
        footer={
          <div className="flex gap-3 justify-end">
            <Button variant="ghost" onClick={() => setShowPaymentModal(false)} disabled={savingPayment}>Cancel</Button>
            <Button variant="primary" leftIcon={<CheckCircle className="w-4 h-4" />} onClick={handleRecordPayment} loading={savingPayment}>
              Record
            </Button>
          </div>
        }
      >
        <div className="space-y-4">
          <div className="p-3 bg-ios-gray-1 dark:bg-gray-800 rounded-ios-lg text-sm">
            <div className="flex justify-between">
              <span className="text-gray-500">Outstanding</span>
              <span className="font-semibold text-orange-600">{formatCurrency(outstanding)}</span>
            </div>
          </div>
          <Input
            label="Payment Amount (MVR)"
            type="number"
            step="0.01"
            value={paymentAmount}
            onChange={e => setPaymentAmount(e.target.value)}
            required
          />
          <Select
            label="Payment Method"
            value={paymentMethod}
            onChange={e => setPaymentMethod(e.target.value)}
            options={PAYMENT_METHOD_OPTIONS}
          />
        </div>
      </Modal>
    </div>
  )
}

function InfoRow({ label, value }) {
  return (
    <div>
      <dt className="text-xs font-semibold text-gray-500 uppercase tracking-wide">{label}</dt>
      <dd className="mt-0.5 text-sm text-gray-900 dark:text-white">{value}</dd>
    </div>
  )
}
