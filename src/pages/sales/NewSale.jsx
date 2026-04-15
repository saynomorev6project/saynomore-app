import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft, Plus, Trash2, Save } from 'lucide-react'
import Card, { CardHeader } from '../../components/ui/Card'
import Button from '../../components/ui/Button'
import Input from '../../components/ui/Input'
import Select from '../../components/ui/Select'
import { supabase } from '../../lib/supabase'
import useToastStore from '../../store/toastStore'
import useAuthStore from '../../store/authStore'
import { formatCurrency, calculateMargin } from '../../lib/utils'
import { PAYMENT_METHOD_OPTIONS } from '../../lib/constants'

const EMPTY_ITEM = {
  batch_id: '',
  sku_id: '',
  quantity: 1,
  unit_price_mvr: 0,
}

export default function NewSale() {
  const navigate = useNavigate()
  const { success, error: showError } = useToastStore()
  const { user } = useAuthStore()

  const [customers, setCustomers] = useState([])
  const [batches, setBatches] = useState([])
  const [saving, setSaving] = useState(false)

  const [form, setForm] = useState({
    customer_id: '',
    sale_date: new Date().toISOString().split('T')[0],
    payment_method: 'cash',
    reference_number: '',
    notes: '',
  })
  const [items, setItems] = useState([{ ...EMPTY_ITEM }])

  useEffect(() => {
    loadMasterData()
    // Auto-generate reference number
    const ref = `SALE-${Date.now().toString().slice(-6)}`
    setForm(f => ({ ...f, reference_number: ref }))
  }, [])

  const loadMasterData = async () => {
    const [{ data: c }, { data: b }] = await Promise.all([
      supabase.from('customers').select('id, name, code, credit_limit_mvr').eq('is_active', true).order('name'),
      supabase
        .from('inventory_batches')
        .select('id, batch_code, quantity_available, landed_cost_per_unit, sku:skus(id, sku_code, product_name)')
        .gt('quantity_available', 0)
        .order('id'),
    ])
    setCustomers(c || [])
    setBatches(b || [])
  }

  const addItem = () => setItems([...items, { ...EMPTY_ITEM }])

  const removeItem = (i) => setItems(items.filter((_, idx) => idx !== i))

  const updateItem = (i, field, value) => {
    const updated = [...items]
    updated[i] = { ...updated[i], [field]: value }

    if (field === 'batch_id') {
      const batch = batches.find(b => b.id === value)
      if (batch) {
        updated[i].sku_id = batch.sku?.id || ''
        // Default sell price: landed cost + 35% margin
        const cost = batch.landed_cost_per_unit || 0
        updated[i].unit_price_mvr = cost > 0 ? Math.ceil(cost / 0.65) : 0
      }
    }
    setItems(updated)
  }

  const totalAmount = items.reduce((sum, item) =>
    sum + (item.quantity * item.unit_price_mvr), 0
  )

  const handleSave = async () => {
    if (!form.customer_id) return showError('Please select a customer')
    if (items.some(i => !i.batch_id || i.quantity <= 0)) {
      return showError('All line items need a batch and quantity > 0')
    }

    try {
      setSaving(true)

      // Check customer credit limit
      const customer = customers.find(c => c.id === form.customer_id)
      if (customer?.credit_limit_mvr > 0 && form.payment_method === 'credit') {
        // Simple check — in production you'd subtract existing AR
        if (totalAmount > customer.credit_limit_mvr) {
          return showError(`Exceeds customer credit limit of ${formatCurrency(customer.credit_limit_mvr)}`)
        }
      }

      const { data: sale, error: saleErr } = await supabase
        .from('sales')
        .insert({
          customer_id: form.customer_id,
          sale_date: form.sale_date,
          reference_number: form.reference_number,
          payment_method: form.payment_method,
          payment_status: 'pending',
          total_amount_mvr: totalAmount,
          amount_paid_mvr: 0,
          notes: form.notes,
          created_by: user?.id,
        })
        .select()
        .single()

      if (saleErr) throw saleErr

      // Insert items
      const itemRows = items.map(item => ({
        sale_id: sale.id,
        batch_id: item.batch_id || null,
        sku_id: item.sku_id,
        quantity: item.quantity,
        unit_price_mvr: item.unit_price_mvr,
        total_price_mvr: item.quantity * item.unit_price_mvr,
      }))

      const { error: itemErr } = await supabase.from('sale_items').insert(itemRows)
      if (itemErr) throw itemErr

      success('Sale recorded successfully!')
      navigate(`/sales/${sale.id}`)
    } catch (err) {
      showError(err.message || 'Failed to save sale')
    } finally {
      setSaving(false)
    }
  }

  const customerOptions = [
    { value: '', label: 'Select customer...' },
    ...customers.map(c => ({ value: c.id, label: `${c.name}${c.code ? ` (${c.code})` : ''}` })),
  ]

  const batchOptions = (selectedBatchId) => [
    { value: '', label: 'Select batch...' },
    ...batches.map(b => ({
      value: b.id,
      label: `${b.sku?.product_name} — Batch ${b.batch_code || b.id.slice(0, 6)} (${b.quantity_available} avail)`,
    })),
  ]

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Button variant="ghost" leftIcon={<ArrowLeft className="w-4 h-4" />} onClick={() => navigate('/sales')}>
            Back
          </Button>
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">New Sale</h1>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">Record a new sale</p>
          </div>
        </div>
        <Button variant="primary" leftIcon={<Save className="w-4 h-4" />} onClick={handleSave} loading={saving}>
          Save Sale
        </Button>
      </div>

      {/* Sale Info */}
      <Card header={<CardHeader title="Sale Information" />}>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Select
            label="Customer"
            value={form.customer_id}
            onChange={e => setForm({ ...form, customer_id: e.target.value })}
            options={customerOptions}
            required
          />
          <Input
            label="Sale Date"
            type="date"
            value={form.sale_date}
            onChange={e => setForm({ ...form, sale_date: e.target.value })}
          />
          <Input
            label="Reference Number"
            value={form.reference_number}
            onChange={e => setForm({ ...form, reference_number: e.target.value })}
          />
          <Select
            label="Payment Method"
            value={form.payment_method}
            onChange={e => setForm({ ...form, payment_method: e.target.value })}
            options={PAYMENT_METHOD_OPTIONS}
          />
        </div>
        <div className="mt-4">
          <Input
            label="Notes"
            value={form.notes}
            onChange={e => setForm({ ...form, notes: e.target.value })}
            placeholder="Any notes..."
          />
        </div>
      </Card>

      {/* Line Items */}
      <Card
        header={
          <CardHeader
            title="Line Items"
            action={
              <Button variant="secondary" size="sm" leftIcon={<Plus className="w-4 h-4" />} onClick={addItem}>
                Add Item
              </Button>
            }
          />
        }
      >
        <div className="space-y-4">
          {items.map((item, i) => {
            const batch = batches.find(b => b.id === item.batch_id)
            const margin = batch?.landed_cost_per_unit && item.unit_price_mvr
              ? calculateMargin(item.unit_price_mvr, batch.landed_cost_per_unit)
              : null

            return (
              <div key={i} className="p-4 bg-ios-gray-1 dark:bg-gray-800 rounded-ios-lg space-y-3">
                <div className="flex items-center justify-between">
                  <p className="font-semibold text-sm text-gray-700 dark:text-gray-300">Item {i + 1}</p>
                  {items.length > 1 && (
                    <button
                      onClick={() => removeItem(i)}
                      className="p-1.5 text-red-500 hover:text-red-700 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
                <Select
                  label="Batch / Product"
                  value={item.batch_id}
                  onChange={e => updateItem(i, 'batch_id', e.target.value)}
                  options={batchOptions(item.batch_id)}
                />
                <div className="grid grid-cols-2 gap-4">
                  <Input
                    label="Quantity"
                    type="number"
                    min="1"
                    max={batch?.quantity_available}
                    value={item.quantity}
                    onChange={e => updateItem(i, 'quantity', parseInt(e.target.value) || 0)}
                  />
                  <Input
                    label="Unit Price (MVR)"
                    type="number"
                    step="0.01"
                    value={item.unit_price_mvr}
                    onChange={e => updateItem(i, 'unit_price_mvr', parseFloat(e.target.value) || 0)}
                  />
                </div>
                {batch && (
                  <div className="flex justify-between text-xs text-gray-500 dark:text-gray-400">
                    <span>Landed cost: {formatCurrency(batch.landed_cost_per_unit || 0)}</span>
                    {margin !== null && (
                      <span className={margin < 0.2 ? 'text-red-500' : margin >= 0.35 ? 'text-green-600' : 'text-orange-500'}>
                        Margin: {(margin * 100).toFixed(1)}%
                      </span>
                    )}
                    <span className="font-semibold">
                      Line total: {formatCurrency(item.quantity * item.unit_price_mvr)}
                    </span>
                  </div>
                )}
              </div>
            )
          })}
        </div>

        {/* Total */}
        <div className="mt-4 pt-4 border-t border-ios-gray-3 dark:border-gray-700 flex justify-between items-center">
          <p className="font-semibold text-gray-700 dark:text-gray-300">Total</p>
          <p className="text-2xl font-bold text-gray-900 dark:text-white">{formatCurrency(totalAmount)}</p>
        </div>
      </Card>
    </div>
  )
}
