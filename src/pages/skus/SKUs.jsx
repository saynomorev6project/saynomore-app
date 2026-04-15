import { useState, useEffect } from 'react'
import { Plus, Search, Edit2, Package } from 'lucide-react'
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
import { useDebounce } from '../../hooks'
import { MAMYPOKO_LINES, SOSOFT_VARIANTS, DIAPER_SIZES } from '../../lib/constants'

const CATEGORY_OPTIONS = [
  { value: 'diapers', label: 'Diapers' },
  { value: 'detergent', label: 'Detergent' },
  { value: 'betel_nut', label: 'Betel Nut' },
  { value: 'chips', label: 'Chips' },
  { value: 'tobacco', label: 'Tobacco' },
  { value: 'fmcg', label: 'General FMCG' },
]

const UOM_OPTIONS = [
  { value: 'carton', label: 'Carton' },
  { value: 'pack', label: 'Pack' },
  { value: 'unit', label: 'Unit' },
  { value: 'kg', label: 'Kilogram' },
  { value: 'litre', label: 'Litre' },
]

const EMPTY_FORM = {
  sku_code: '',
  product_name: '',
  category: 'fmcg',
  brand: '',
  variant: '',
  size: '',
  uom: 'carton',
  units_per_carton: 1,
  weight_kg: 0,
  is_active: true,
  notes: '',
}

export default function SKUs() {
  const { success, error: showError } = useToastStore()
  const [skus, setSkus] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [filterCategory, setFilterCategory] = useState('')
  const [showModal, setShowModal] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [saving, setSaving] = useState(false)
  const [form, setForm] = useState(EMPTY_FORM)

  const debouncedSearch = useDebounce(search, 300)

  useEffect(() => {
    loadSKUs()
  }, [])

  const loadSKUs = async () => {
    try {
      setLoading(true)
      const { data, error } = await supabase
        .from('skus')
        .select('*')
        .order('product_name')
      if (error) throw error
      setSkus(data || [])
    } catch (err) {
      showError(err.message || 'Failed to load SKUs')
    } finally {
      setLoading(false)
    }
  }

  const filtered = skus.filter(s => {
    const matchSearch = !debouncedSearch ||
      s.product_name?.toLowerCase().includes(debouncedSearch.toLowerCase()) ||
      s.sku_code?.toLowerCase().includes(debouncedSearch.toLowerCase()) ||
      s.brand?.toLowerCase().includes(debouncedSearch.toLowerCase())
    const matchCategory = !filterCategory || s.category === filterCategory
    return matchSearch && matchCategory
  })

  const openCreate = () => {
    setForm(EMPTY_FORM)
    setEditingId(null)
    setShowModal(true)
  }

  const openEdit = (sku) => {
    setForm({
      sku_code: sku.sku_code || '',
      product_name: sku.product_name || '',
      category: sku.category || 'fmcg',
      brand: sku.brand || '',
      variant: sku.variant || '',
      size: sku.size || '',
      uom: sku.uom || 'carton',
      units_per_carton: sku.units_per_carton || 1,
      weight_kg: sku.weight_kg || 0,
      is_active: sku.is_active ?? true,
      notes: sku.notes || '',
    })
    setEditingId(sku.id)
    setShowModal(true)
  }

  const handleSave = async () => {
    if (!form.product_name.trim()) return showError('Product name is required')
    if (!form.sku_code.trim()) return showError('SKU code is required')

    try {
      setSaving(true)
      if (editingId) {
        const { error } = await supabase
          .from('skus')
          .update({ ...form, updated_at: new Date().toISOString() })
          .eq('id', editingId)
        if (error) throw error
        success('SKU updated')
      } else {
        const { error } = await supabase
          .from('skus')
          .insert(form)
        if (error) throw error
        success('SKU created')
      }
      setShowModal(false)
      loadSKUs()
    } catch (err) {
      showError(err.message || 'Failed to save SKU')
    } finally {
      setSaving(false)
    }
  }

  const getCategoryColor = (cat) => {
    const map = { diapers: 'blue', detergent: 'green', betel_nut: 'orange', chips: 'yellow', tobacco: 'red', fmcg: 'gray' }
    return map[cat] || 'gray'
  }

  if (loading) return <Loading fullScreen text="Loading SKUs..." />

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">SKUs</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            {skus.length} product{skus.length !== 1 ? 's' : ''} in catalog
          </p>
        </div>
        <Button variant="primary" leftIcon={<Plus className="w-4 h-4" />} onClick={openCreate}>
          New SKU
        </Button>
      </div>

      {/* Filters */}
      <div className="flex gap-3">
        <div className="flex-1">
          <Input
            placeholder="Search by name, code, or brand..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            prefix={<Search className="w-4 h-4" />}
          />
        </div>
        <Select
          value={filterCategory}
          onChange={e => setFilterCategory(e.target.value)}
          options={[{ value: '', label: 'All Categories' }, ...CATEGORY_OPTIONS]}
        />
      </div>

      {/* Grid */}
      {filtered.length === 0 ? (
        <EmptyState
          icon={Package}
          title="No SKUs found"
          description={search || filterCategory ? 'Try different filters' : 'Add your first SKU to the catalog'}
          action={
            !search && !filterCategory && (
              <Button variant="primary" onClick={openCreate}>Add SKU</Button>
            )
          }
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map(sku => (
            <Card key={sku.id}>
              <div className="flex items-start justify-between mb-3">
                <div className="w-10 h-10 rounded-ios-lg bg-ios-gray-2 dark:bg-gray-800 flex items-center justify-center">
                  <Package className="w-5 h-5 text-gray-500" />
                </div>
                <div className="flex items-center gap-1">
                  <Badge variant={getCategoryColor(sku.category)}>
                    {CATEGORY_OPTIONS.find(c => c.value === sku.category)?.label || sku.category}
                  </Badge>
                  {!sku.is_active && <Badge variant="gray">Inactive</Badge>}
                </div>
              </div>

              <p className="font-semibold text-gray-900 dark:text-white leading-tight mb-0.5">
                {sku.product_name}
              </p>
              {(sku.variant || sku.size) && (
                <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">
                  {[sku.variant, sku.size].filter(Boolean).join(' · ')}
                </p>
              )}
              <p className="font-mono text-xs text-gray-400 dark:text-gray-500 mb-3">
                {sku.sku_code}
              </p>

              <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400 mb-3">
                <span>{sku.brand || '—'}</span>
                <span>{sku.units_per_carton} {sku.uom}</span>
              </div>

              <Button
                variant="ghost"
                size="sm"
                leftIcon={<Edit2 className="w-3.5 h-3.5" />}
                fullWidth
                onClick={() => openEdit(sku)}
              >
                Edit
              </Button>
            </Card>
          ))}
        </div>
      )}

      {/* Modal */}
      <Modal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        title={editingId ? 'Edit SKU' : 'New SKU'}
        footer={
          <div className="flex gap-3 justify-end">
            <Button variant="ghost" onClick={() => setShowModal(false)} disabled={saving}>Cancel</Button>
            <Button variant="primary" onClick={handleSave} loading={saving}>
              {editingId ? 'Save Changes' : 'Create SKU'}
            </Button>
          </div>
        }
      >
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="SKU Code"
              value={form.sku_code}
              onChange={e => setForm({ ...form, sku_code: e.target.value.toUpperCase() })}
              placeholder="e.g. MAMY-XK-M-48"
              required
            />
            <Select
              label="Category"
              value={form.category}
              onChange={e => setForm({ ...form, category: e.target.value })}
              options={CATEGORY_OPTIONS}
            />
          </div>
          <Input
            label="Product Name"
            value={form.product_name}
            onChange={e => setForm({ ...form, product_name: e.target.value })}
            placeholder="e.g. Mamypoko Extra Kering Pants M 48s"
            required
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Brand"
              value={form.brand}
              onChange={e => setForm({ ...form, brand: e.target.value })}
              placeholder="e.g. Mamypoko"
            />
            <Input
              label="Variant"
              value={form.variant}
              onChange={e => setForm({ ...form, variant: e.target.value })}
              placeholder="e.g. Extra Kering"
            />
          </div>
          <div className="grid grid-cols-3 gap-4">
            <Input
              label="Size"
              value={form.size}
              onChange={e => setForm({ ...form, size: e.target.value })}
              placeholder="e.g. M, L, XL"
            />
            <Select
              label="UOM"
              value={form.uom}
              onChange={e => setForm({ ...form, uom: e.target.value })}
              options={UOM_OPTIONS}
            />
            <Input
              label="Units/Carton"
              type="number"
              value={form.units_per_carton}
              onChange={e => setForm({ ...form, units_per_carton: parseInt(e.target.value) || 1 })}
            />
          </div>
          <Input
            label="Weight per Carton (kg)"
            type="number"
            step="0.1"
            value={form.weight_kg}
            onChange={e => setForm({ ...form, weight_kg: parseFloat(e.target.value) || 0 })}
          />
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
