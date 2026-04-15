import { useState, useEffect } from 'react'
import { Plus, Search, Edit2, Star, Users } from 'lucide-react'
import Card from '../../components/ui/Card'
import Button from '../../components/ui/Button'
import Badge from '../../components/ui/Badge'
import Loading from '../../components/ui/Loading'
import EmptyState from '../../components/ui/EmptyState'
import Modal from '../../components/ui/Modal'
import Input from '../../components/ui/Input'
import Select from '../../components/ui/Select'
import { supabase } from '../../lib/supabase'
import useToastStore from '../../store/toastStore'
import { CUSTOMER_TYPE_OPTIONS, MALDIVES_ISLANDS } from '../../lib/constants'
import { useDebounce } from '../../hooks'
import { formatCurrency } from '../../lib/utils'

const EMPTY_FORM = {
  name: '',
  code: '',
  type: 'trade',
  island: 'Malé',
  contact_person: '',
  contact_phone: '',
  contact_email: '',
  credit_limit_mvr: 0,
  credit_days: 0,
  is_favorite: false,
  is_active: true,
  notes: '',
}

const ISLAND_OPTIONS = MALDIVES_ISLANDS.map(i => ({ value: i, label: i }))

const TYPE_COLORS = {
  retail: 'blue',
  trade: 'green',
  wholesale: 'orange',
  distributor: 'purple',
  corporate: 'indigo',
}

export default function Customers() {
  const { success, error: showError } = useToastStore()
  const [customers, setCustomers] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [filterType, setFilterType] = useState('')
  const [showModal, setShowModal] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [saving, setSaving] = useState(false)
  const [form, setForm] = useState(EMPTY_FORM)

  const debouncedSearch = useDebounce(search, 300)

  useEffect(() => {
    loadCustomers()
  }, [])

  const loadCustomers = async () => {
    try {
      setLoading(true)
      const { data, error } = await supabase
        .from('customers')
        .select('*')
        .order('is_favorite', { ascending: false })
        .order('name')
      if (error) throw error
      setCustomers(data || [])
    } catch (err) {
      showError(err.message || 'Failed to load customers')
    } finally {
      setLoading(false)
    }
  }

  const filtered = customers.filter(c => {
    const matchSearch = !debouncedSearch ||
      c.name?.toLowerCase().includes(debouncedSearch.toLowerCase()) ||
      c.code?.toLowerCase().includes(debouncedSearch.toLowerCase()) ||
      c.island?.toLowerCase().includes(debouncedSearch.toLowerCase())
    const matchType = !filterType || c.type === filterType
    return matchSearch && matchType
  })

  const openCreate = () => {
    setForm(EMPTY_FORM)
    setEditingId(null)
    setShowModal(true)
  }

  const openEdit = (customer) => {
    setForm({
      name: customer.name || '',
      code: customer.code || '',
      type: customer.type || 'trade',
      island: customer.island || 'Malé',
      contact_person: customer.contact_person || '',
      contact_phone: customer.contact_phone || '',
      contact_email: customer.contact_email || '',
      credit_limit_mvr: customer.credit_limit_mvr || 0,
      credit_days: customer.credit_days || 0,
      is_favorite: customer.is_favorite || false,
      is_active: customer.is_active ?? true,
      notes: customer.notes || '',
    })
    setEditingId(customer.id)
    setShowModal(true)
  }

  const handleSave = async () => {
    if (!form.name.trim()) return showError('Customer name is required')

    try {
      setSaving(true)
      // Auto-generate code if missing
      const payload = {
        ...form,
        code: form.code.trim() || form.name.slice(0, 6).toUpperCase().replace(/\s/g, ''),
      }
      if (editingId) {
        const { error } = await supabase
          .from('customers')
          .update({ ...payload, updated_at: new Date().toISOString() })
          .eq('id', editingId)
        if (error) throw error
        success('Customer updated')
      } else {
        const { error } = await supabase
          .from('customers')
          .insert(payload)
        if (error) throw error
        success('Customer created')
      }
      setShowModal(false)
      loadCustomers()
    } catch (err) {
      showError(err.message || 'Failed to save customer')
    } finally {
      setSaving(false)
    }
  }

  const toggleFavorite = async (customer) => {
    try {
      const { error } = await supabase
        .from('customers')
        .update({ is_favorite: !customer.is_favorite })
        .eq('id', customer.id)
      if (error) throw error
      loadCustomers()
    } catch (err) {
      showError(err.message)
    }
  }

  if (loading) return <Loading fullScreen text="Loading customers..." />

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Customers</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            {customers.length} customer{customers.length !== 1 ? 's' : ''}
          </p>
        </div>
        <Button variant="primary" leftIcon={<Plus className="w-4 h-4" />} onClick={openCreate}>
          New Customer
        </Button>
      </div>

      {/* Filters */}
      <div className="flex gap-3">
        <div className="flex-1">
          <Input
            placeholder="Search by name, code, or island..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            prefix={<Search className="w-4 h-4" />}
          />
        </div>
        <Select
          value={filterType}
          onChange={e => setFilterType(e.target.value)}
          options={[{ value: '', label: 'All Types' }, ...CUSTOMER_TYPE_OPTIONS]}
        />
      </div>

      {/* List */}
      {filtered.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No customers found"
          description={search || filterType ? 'Try different filters' : 'Add your first customer'}
          action={
            !search && !filterType && (
              <Button variant="primary" onClick={openCreate}>Add Customer</Button>
            )
          }
        />
      ) : (
        <div className="space-y-3">
          {filtered.map(customer => (
            <Card key={customer.id}>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4 min-w-0">
                  <button
                    onClick={() => toggleFavorite(customer)}
                    className="flex-shrink-0 p-1 transition-colors"
                  >
                    <Star
                      className={`w-5 h-5 ${customer.is_favorite ? 'text-yellow-500 fill-yellow-500' : 'text-gray-300 dark:text-gray-600'}`}
                    />
                  </button>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="font-semibold text-gray-900 dark:text-white">{customer.name}</p>
                      {customer.code && (
                        <span className="font-mono text-xs text-gray-500 bg-ios-gray-2 dark:bg-gray-800 px-1.5 py-0.5 rounded">
                          {customer.code}
                        </span>
                      )}
                      <Badge variant={TYPE_COLORS[customer.type] || 'gray'}>
                        {CUSTOMER_TYPE_OPTIONS.find(t => t.value === customer.type)?.label || customer.type}
                      </Badge>
                      {!customer.is_active && <Badge variant="gray">Inactive</Badge>}
                    </div>
                    <div className="flex items-center gap-3 mt-0.5 text-sm text-gray-500 dark:text-gray-400 flex-wrap">
                      {customer.island && <span>{customer.island}</span>}
                      {customer.credit_limit_mvr > 0 && (
                        <span>· Credit: {formatCurrency(customer.credit_limit_mvr)}</span>
                      )}
                      {customer.credit_days > 0 && <span>· {customer.credit_days}d terms</span>}
                    </div>
                  </div>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  leftIcon={<Edit2 className="w-4 h-4" />}
                  onClick={() => openEdit(customer)}
                  className="flex-shrink-0"
                >
                  Edit
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Modal */}
      <Modal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        title={editingId ? 'Edit Customer' : 'New Customer'}
        footer={
          <div className="flex gap-3 justify-end">
            <Button variant="ghost" onClick={() => setShowModal(false)} disabled={saving}>Cancel</Button>
            <Button variant="primary" onClick={handleSave} loading={saving}>
              {editingId ? 'Save Changes' : 'Create Customer'}
            </Button>
          </div>
        }
      >
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Customer Name"
              value={form.name}
              onChange={e => setForm({ ...form, name: e.target.value })}
              placeholder="e.g. Lekker Maldives"
              required
            />
            <Input
              label="Code"
              value={form.code}
              onChange={e => setForm({ ...form, code: e.target.value.toUpperCase() })}
              placeholder="Auto-generated if blank"
              hint="Optional short code"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Select
              label="Customer Type"
              value={form.type}
              onChange={e => setForm({ ...form, type: e.target.value })}
              options={CUSTOMER_TYPE_OPTIONS}
            />
            <Select
              label="Island"
              value={form.island}
              onChange={e => setForm({ ...form, island: e.target.value })}
              options={ISLAND_OPTIONS}
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Contact Person"
              value={form.contact_person}
              onChange={e => setForm({ ...form, contact_person: e.target.value })}
            />
            <Input
              label="Phone"
              value={form.contact_phone}
              onChange={e => setForm({ ...form, contact_phone: e.target.value })}
              placeholder="+960 xxx-xxxx"
            />
          </div>
          <Input
            label="Email"
            type="email"
            value={form.contact_email}
            onChange={e => setForm({ ...form, contact_email: e.target.value })}
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Credit Limit (MVR)"
              type="number"
              value={form.credit_limit_mvr}
              onChange={e => setForm({ ...form, credit_limit_mvr: parseFloat(e.target.value) || 0 })}
            />
            <Input
              label="Credit Days"
              type="number"
              value={form.credit_days}
              onChange={e => setForm({ ...form, credit_days: parseInt(e.target.value) || 0 })}
            />
          </div>
          <div className="flex items-center gap-3">
            <input
              type="checkbox"
              id="is_favorite"
              checked={form.is_favorite}
              onChange={e => setForm({ ...form, is_favorite: e.target.checked })}
              className="w-4 h-4 rounded"
            />
            <label htmlFor="is_favorite" className="text-sm font-medium text-gray-700 dark:text-gray-300">
              Mark as Priority / Favorite
            </label>
          </div>
          <Input
            label="Notes"
            value={form.notes}
            onChange={e => setForm({ ...form, notes: e.target.value })}
            placeholder="Any notes..."
          />
        </div>
      </Modal>
    </div>
  )
}
