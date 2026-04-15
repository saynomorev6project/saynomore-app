import { useState, useEffect } from 'react'
import { Plus, Search, Edit2, ToggleLeft, ToggleRight } from 'lucide-react'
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
import { COUNTRY_OPTIONS } from '../../lib/constants'
import { useDebounce } from '../../hooks'

const PAYMENT_TERM_OPTIONS = [
  { value: 'COD', label: 'Cash on Delivery' },
  { value: 'NET7', label: 'Net 7 Days' },
  { value: 'NET15', label: 'Net 15 Days' },
  { value: 'NET30', label: 'Net 30 Days' },
  { value: 'NET60', label: 'Net 60 Days' },
  { value: 'ADVANCE', label: 'Advance Payment' },
]

const EMPTY_FORM = {
  name: '',
  code: '',
  origin_country: 'ID',
  contact_person: '',
  contact_email: '',
  contact_phone: '',
  payment_terms: 'NET30',
  lead_time_days: 30,
  notes: '',
  is_active: true,
}

export default function Suppliers() {
  const { success, error: showError } = useToastStore()
  const [suppliers, setSuppliers] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [showModal, setShowModal] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [saving, setSaving] = useState(false)
  const [form, setForm] = useState(EMPTY_FORM)

  const debouncedSearch = useDebounce(search, 300)

  useEffect(() => {
    loadSuppliers()
  }, [])

  const loadSuppliers = async () => {
    try {
      setLoading(true)
      const { data, error } = await supabase
        .from('suppliers')
        .select('*')
        .order('name')
      if (error) throw error
      setSuppliers(data || [])
    } catch (err) {
      showError(err.message || 'Failed to load suppliers')
    } finally {
      setLoading(false)
    }
  }

  const filtered = suppliers.filter(s =>
    !debouncedSearch ||
    s.name?.toLowerCase().includes(debouncedSearch.toLowerCase()) ||
    s.code?.toLowerCase().includes(debouncedSearch.toLowerCase())
  )

  const openCreate = () => {
    setForm(EMPTY_FORM)
    setEditingId(null)
    setShowModal(true)
  }

  const openEdit = (supplier) => {
    setForm({
      name: supplier.name || '',
      code: supplier.code || '',
      origin_country: supplier.origin_country || 'ID',
      contact_person: supplier.contact_person || '',
      contact_email: supplier.contact_email || '',
      contact_phone: supplier.contact_phone || '',
      payment_terms: supplier.payment_terms || 'NET30',
      lead_time_days: supplier.lead_time_days || 30,
      notes: supplier.notes || '',
      is_active: supplier.is_active ?? true,
    })
    setEditingId(supplier.id)
    setShowModal(true)
  }

  const handleSave = async () => {
    if (!form.name.trim()) return showError('Supplier name is required')
    if (!form.code.trim()) return showError('Supplier code is required')

    try {
      setSaving(true)
      if (editingId) {
        const { error } = await supabase
          .from('suppliers')
          .update({ ...form, updated_at: new Date().toISOString() })
          .eq('id', editingId)
        if (error) throw error
        success('Supplier updated')
      } else {
        const { error } = await supabase
          .from('suppliers')
          .insert(form)
        if (error) throw error
        success('Supplier created')
      }
      setShowModal(false)
      loadSuppliers()
    } catch (err) {
      showError(err.message || 'Failed to save supplier')
    } finally {
      setSaving(false)
    }
  }

  const toggleActive = async (supplier) => {
    try {
      const { error } = await supabase
        .from('suppliers')
        .update({ is_active: !supplier.is_active })
        .eq('id', supplier.id)
      if (error) throw error
      success(supplier.is_active ? 'Supplier deactivated' : 'Supplier activated')
      loadSuppliers()
    } catch (err) {
      showError(err.message)
    }
  }

  if (loading) return <Loading fullScreen text="Loading suppliers..." />

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Suppliers</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            {suppliers.length} supplier{suppliers.length !== 1 ? 's' : ''} registered
          </p>
        </div>
        <Button variant="primary" leftIcon={<Plus className="w-4 h-4" />} onClick={openCreate}>
          New Supplier
        </Button>
      </div>

      {/* Search */}
      <Input
        placeholder="Search by name or code..."
        value={search}
        onChange={e => setSearch(e.target.value)}
        prefix={<Search className="w-4 h-4" />}
      />

      {/* List */}
      {filtered.length === 0 ? (
        <EmptyState
          title="No suppliers found"
          description={search ? 'Try a different search term' : 'Add your first supplier to get started'}
          action={
            !search && (
              <Button variant="primary" onClick={openCreate}>
                Add Supplier
              </Button>
            )
          }
        />
      ) : (
        <div className="space-y-3">
          {filtered.map(supplier => (
            <Card key={supplier.id}>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4 min-w-0">
                  <div className="w-10 h-10 rounded-ios-lg bg-ios-gray-2 dark:bg-gray-800 flex items-center justify-center flex-shrink-0">
                    <span className="text-xs font-bold text-gray-600 dark:text-gray-400">
                      {supplier.code?.slice(0, 2).toUpperCase()}
                    </span>
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="font-semibold text-gray-900 dark:text-white">{supplier.name}</p>
                      <span className="font-mono text-xs text-gray-500 bg-ios-gray-2 dark:bg-gray-800 px-1.5 py-0.5 rounded">
                        {supplier.code}
                      </span>
                      <Badge variant={supplier.is_active ? 'green' : 'gray'}>
                        {supplier.is_active ? 'Active' : 'Inactive'}
                      </Badge>
                    </div>
                    <div className="flex items-center gap-3 mt-0.5 text-sm text-gray-500 dark:text-gray-400 flex-wrap">
                      {supplier.origin_country && (
                        <span>{COUNTRY_OPTIONS.find(c => c.value === supplier.origin_country)?.label || supplier.origin_country}</span>
                      )}
                      {supplier.payment_terms && <span>· {supplier.payment_terms}</span>}
                      {supplier.lead_time_days && <span>· {supplier.lead_time_days}d lead time</span>}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                  <Button
                    variant="ghost"
                    size="sm"
                    leftIcon={<Edit2 className="w-4 h-4" />}
                    onClick={() => openEdit(supplier)}
                  >
                    Edit
                  </Button>
                  <button
                    onClick={() => toggleActive(supplier)}
                    className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 transition-colors"
                    title={supplier.is_active ? 'Deactivate' : 'Activate'}
                  >
                    {supplier.is_active
                      ? <ToggleRight className="w-5 h-5 text-ios-green" />
                      : <ToggleLeft className="w-5 h-5" />}
                  </button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Create / Edit Modal */}
      <Modal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        title={editingId ? 'Edit Supplier' : 'New Supplier'}
        footer={
          <div className="flex gap-3 justify-end">
            <Button variant="ghost" onClick={() => setShowModal(false)} disabled={saving}>
              Cancel
            </Button>
            <Button variant="primary" onClick={handleSave} loading={saving}>
              {editingId ? 'Save Changes' : 'Create Supplier'}
            </Button>
          </div>
        }
      >
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Supplier Name"
              value={form.name}
              onChange={e => setForm({ ...form, name: e.target.value })}
              placeholder="e.g. PT Sumber Makmur"
              required
            />
            <Input
              label="Code"
              value={form.code}
              onChange={e => setForm({ ...form, code: e.target.value.toUpperCase() })}
              placeholder="e.g. PTSUM"
              required
              hint="Short unique identifier"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Select
              label="Origin Country"
              value={form.origin_country}
              onChange={e => setForm({ ...form, origin_country: e.target.value })}
              options={COUNTRY_OPTIONS}
            />
            <Select
              label="Payment Terms"
              value={form.payment_terms}
              onChange={e => setForm({ ...form, payment_terms: e.target.value })}
              options={PAYMENT_TERM_OPTIONS}
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Contact Person"
              value={form.contact_person}
              onChange={e => setForm({ ...form, contact_person: e.target.value })}
              placeholder="Full name"
            />
            <Input
              label="Lead Time (Days)"
              type="number"
              value={form.lead_time_days}
              onChange={e => setForm({ ...form, lead_time_days: parseInt(e.target.value) || 0 })}
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Email"
              type="email"
              value={form.contact_email}
              onChange={e => setForm({ ...form, contact_email: e.target.value })}
              placeholder="supplier@example.com"
            />
            <Input
              label="Phone"
              value={form.contact_phone}
              onChange={e => setForm({ ...form, contact_phone: e.target.value })}
              placeholder="+62 xxx xxxx xxxx"
            />
          </div>
          <Input
            label="Notes"
            value={form.notes}
            onChange={e => setForm({ ...form, notes: e.target.value })}
            placeholder="Any additional notes..."
          />
        </div>
      </Modal>
    </div>
  )
}
