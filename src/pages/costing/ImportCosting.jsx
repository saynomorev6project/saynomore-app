import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft, ArrowRight, Save, Ship, Package, Plane, FileCheck } from 'lucide-react'
import Card, { CardHeader } from '../../components/ui/Card'
import Button from '../../components/ui/Button'
import Input from '../../components/ui/Input'
import Select from '../../components/ui/Select'
import { Textarea } from '../../components/ui/FormControls'
import Badge from '../../components/ui/Badge'
import useToastStore from '../../store/toastStore'
import { 
  formatCurrency, 
  calculateCBM, 
  allocateFreightByCBM,
  calculateCustomsDuty 
} from '../../lib/utils'
import { CURRENCIES, SHIPMENT_STATUS, DEFAULTS } from '../../lib/constants'
import { supabase } from '../../lib/supabase'

/**
 * Import Costing Wizard - 4 Steps
 * 1. Shipment Info
 * 2. Products & Quantities
 * 3. Freight Allocation
 * 4. Clearing & Last Mile
 */
export default function ImportCosting() {
  const navigate = useNavigate()
  const { success, error: showError } = useToastStore()
  
  const [step, setStep] = useState(1)
  const [saving, setSaving] = useState(false)
  
  // Step 1: Shipment Info
  const [shipmentInfo, setShipmentInfo] = useState({
    reference_number: '',
    shipment_date: new Date().toISOString().split('T')[0],
    supplier_id: '',
    supplier_invoice_number: '',
    supplier_invoice_currency: 'USD',
    exchange_rate_to_mvr: DEFAULTS.EXCHANGE_RATE_USD_MVR,
    notes: '',
  })
  
  // Step 2: Products
  const [products, setProducts] = useState([
    {
      sku_id: '',
      packs_ordered: 0,
      supplier_cost_per_carton: 0,
      carton_length_cm: 0,
      carton_width_cm: 0,
      carton_height_cm: 0,
      calculated_cbm: 0,
    }
  ])
  
  // Step 3: Freight
  const [freight, setFreight] = useState({
    mode: 'cbm', // cbm or manual
    indonesia_inland_freight_usd: 0,
    indonesia_origin_handling_usd: 0,
    indonesia_export_docs_usd: 0,
    ocean_freight_usd: 0,
    marine_insurance_usd: 0,
    male_dest_handling_usd: 0,
  })
  
  // Step 4: Clearing & Last Mile
  const [clearing, setClearing] = useState({
    male_port_fees_mvr: 0,
    clearing_agent_fee_mvr: 0,
    mira_duty_mvr: 0,
    mpl_charges_mvr: 0,
    other_clearance_mvr: 0,
    godown_charges_mvr: 0,
    local_transport_mvr: 0,
    labour_mvr: 0,
    delivery_mvr: 0,
    shrinkage_percent: 2,
    misc_mvr: 0,
  })
  
  const steps = [
    { number: 1, title: 'Shipment Info', icon: Ship },
    { number: 2, title: 'Products', icon: Package },
    { number: 3, title: 'Freight', icon: Plane },
    { number: 4, title: 'Clearing', icon: FileCheck },
  ]
  
  const handleNext = () => {
    if (step < 4) setStep(step + 1)
    else handleSave()
  }
  
  const handleBack = () => {
    if (step > 1) setStep(step - 1)
  }
  
  const handleSave = async () => {
    try {
      setSaving(true)
      
      // Calculate total CBM
      const totalCBM = products.reduce((sum, p) => sum + p.calculated_cbm, 0)
      
      // Calculate total costs in MVR
      const totalSupplierCost = products.reduce((sum, p) => 
        sum + (p.packs_ordered * p.supplier_cost_per_carton), 0
      ) * shipmentInfo.exchange_rate_to_mvr
      
      const totalFreightUSD = 
        freight.indonesia_inland_freight_usd +
        freight.indonesia_origin_handling_usd +
        freight.indonesia_export_docs_usd +
        freight.ocean_freight_usd +
        freight.marine_insurance_usd +
        freight.male_dest_handling_usd
      
      const totalFreightMVR = totalFreightUSD * shipmentInfo.exchange_rate_to_mvr
      
      const totalClearingMVR = 
        clearing.male_port_fees_mvr +
        clearing.clearing_agent_fee_mvr +
        clearing.mira_duty_mvr +
        clearing.mpl_charges_mvr +
        clearing.other_clearance_mvr
      
      const totalLastMileMVR = 
        clearing.godown_charges_mvr +
        clearing.local_transport_mvr +
        clearing.labour_mvr +
        clearing.delivery_mvr +
        clearing.misc_mvr
      
      // Create shipment
      const { data: shipment, error: shipmentError } = await supabase
        .from('shipments')
        .insert({
          reference_number: shipmentInfo.reference_number,
          shipment_date: shipmentInfo.shipment_date,
          supplier_id: shipmentInfo.supplier_id,
          supplier_invoice_number: shipmentInfo.supplier_invoice_number,
          supplier_invoice_currency: shipmentInfo.supplier_invoice_currency,
          exchange_rate_to_mvr: shipmentInfo.exchange_rate_to_mvr,
          status: 'draft',
          total_supplier_cost_mvr: totalSupplierCost,
          total_freight_cost_mvr: totalFreightMVR,
          total_clearing_cost_mvr: totalClearingMVR,
          total_last_mile_cost_mvr: totalLastMileMVR,
          notes: shipmentInfo.notes,
        })
        .select()
        .single()
      
      if (shipmentError) throw shipmentError
      
      // Create shipment items with cost allocation
      for (const product of products) {
        // Calculate freight allocation
        const freightShare = freight.mode === 'cbm' 
          ? allocateFreightByCBM(product.calculated_cbm, totalCBM, totalFreightMVR)
          : totalFreightMVR / products.length // Simple equal split for manual
        
        // Calculate clearing share (proportional to supplier cost)
        const clearingShare = (product.packs_ordered * product.supplier_cost_per_carton * shipmentInfo.exchange_rate_to_mvr / totalSupplierCost) * totalClearingMVR
        
        // Calculate last mile share
        const lastMileShare = (product.packs_ordered * product.supplier_cost_per_carton * shipmentInfo.exchange_rate_to_mvr / totalSupplierCost) * totalLastMileMVR
        
        await supabase
          .from('shipment_items')
          .insert({
            shipment_id: shipment.id,
            sku_id: product.sku_id,
            packs_ordered: product.packs_ordered,
            supplier_cost_per_carton: product.supplier_cost_per_carton,
            carton_length_cm: product.carton_length_cm,
            carton_width_cm: product.carton_width_cm,
            carton_height_cm: product.carton_height_cm,
            freight_cost_mvr: freightShare,
            clearing_cost_mvr: clearingShare,
            last_mile_cost_mvr: lastMileShare,
          })
      }
      
      success('Shipment created successfully!')
      navigate(`/costing/${shipment.id}`)
      
    } catch (error) {
      console.error('Error saving shipment:', error)
      showError(error.message || 'Failed to save shipment')
    } finally {
      setSaving(false)
    }
  }
  
  const addProduct = () => {
    setProducts([...products, {
      sku_id: '',
      packs_ordered: 0,
      supplier_cost_per_carton: 0,
      carton_length_cm: 0,
      carton_width_cm: 0,
      carton_height_cm: 0,
      calculated_cbm: 0,
    }])
  }
  
  const updateProduct = (index, field, value) => {
    const updated = [...products]
    updated[index][field] = value
    
    // Auto-calculate CBM if dimensions change
    if (['carton_length_cm', 'carton_width_cm', 'carton_height_cm'].includes(field)) {
      const p = updated[index]
      updated[index].calculated_cbm = calculateCBM(
        p.carton_length_cm, 
        p.carton_width_cm, 
        p.carton_height_cm
      )
    }
    
    setProducts(updated)
  }
  
  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            New Import Shipment
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            4-step wizard for complete landed cost tracking
          </p>
        </div>
        
        <Button
          variant="ghost"
          leftIcon={<ArrowLeft className="w-4 h-4" />}
          onClick={() => navigate('/costing')}
        >
          Back
        </Button>
      </div>
      
      {/* Progress Steps */}
      <div className="flex items-center justify-between">
        {steps.map((s, i) => (
          <div key={s.number} className="flex items-center flex-1">
            <div className="flex items-center gap-3">
              <div className={`
                w-10 h-10 rounded-full flex items-center justify-center font-semibold transition-all
                ${step >= s.number 
                  ? 'bg-ios-blue text-white' 
                  : 'bg-ios-gray-2 dark:bg-gray-800 text-gray-500'
                }
              `}>
                {step > s.number ? '✓' : s.number}
              </div>
              
              <div className="hidden sm:block">
                <p className={`text-sm font-semibold ${
                  step >= s.number 
                    ? 'text-gray-900 dark:text-white' 
                    : 'text-gray-500'
                }`}>
                  {s.title}
                </p>
              </div>
            </div>
            
            {i < steps.length - 1 && (
              <div className={`flex-1 h-1 mx-4 rounded ${
                step > s.number 
                  ? 'bg-ios-blue' 
                  : 'bg-ios-gray-3 dark:bg-gray-700'
              }`} />
            )}
          </div>
        ))}
      </div>
      
      {/* Step Content */}
      <Card>
        {step === 1 && (
          <StepOne 
            data={shipmentInfo} 
            onChange={setShipmentInfo} 
          />
        )}
        
        {step === 2 && (
          <StepTwo 
            products={products}
            onUpdate={updateProduct}
            onAdd={addProduct}
          />
        )}
        
        {step === 3 && (
          <StepThree 
            data={freight}
            onChange={setFreight}
            products={products}
          />
        )}
        
        {step === 4 && (
          <StepFour 
            data={clearing}
            onChange={setClearing}
          />
        )}
      </Card>
      
      {/* Navigation Buttons */}
      <div className="flex items-center justify-between">
        <Button
          variant="ghost"
          leftIcon={<ArrowLeft className="w-4 h-4" />}
          onClick={handleBack}
          disabled={step === 1 || saving}
        >
          Back
        </Button>
        
        <div className="flex items-center gap-3">
          <Badge variant="default">
            Step {step} of 4
          </Badge>
          
          <Button
            variant="primary"
            rightIcon={step < 4 ? <ArrowRight className="w-4 h-4" /> : <Save className="w-4 h-4" />}
            onClick={handleNext}
            loading={saving}
          >
            {step < 4 ? 'Continue' : 'Save Shipment'}
          </Button>
        </div>
      </div>
    </div>
  )
}

// Step Components
function StepOne({ data, onChange }) {
  return (
    <div className="space-y-4">
      <h2 className="text-lg font-bold">Shipment Information</h2>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Input
          label="Shipment Reference"
          value={data.reference_number}
          onChange={(e) => onChange({ ...data, reference_number: e.target.value })}
          placeholder="SHP-2026-001"
          required
        />
        
        <Input
          label="Shipment Date"
          type="date"
          value={data.shipment_date}
          onChange={(e) => onChange({ ...data, shipment_date: e.target.value })}
          required
        />
        
        <Input
          label="Supplier Invoice Number"
          value={data.supplier_invoice_number}
          onChange={(e) => onChange({ ...data, supplier_invoice_number: e.target.value })}
          placeholder="INV-12345"
        />
        
        <Select
          label="Invoice Currency"
          value={data.supplier_invoice_currency}
          onChange={(e) => onChange({ ...data, supplier_invoice_currency: e.target.value })}
          options={Object.values(CURRENCIES).map(c => ({ value: c, label: c }))}
        />
        
        <Input
          label="Exchange Rate to MVR"
          type="number"
          step="0.01"
          value={data.exchange_rate_to_mvr}
          onChange={(e) => onChange({ ...data, exchange_rate_to_mvr: parseFloat(e.target.value) })}
          hint={`1 ${data.supplier_invoice_currency} = MVR ${data.exchange_rate_to_mvr}`}
          required
        />
      </div>
      
      <Textarea
        label="Notes"
        value={data.notes}
        onChange={(e) => onChange({ ...data, notes: e.target.value })}
        placeholder="Any additional notes about this shipment..."
        rows={3}
      />
    </div>
  )
}

function StepTwo({ products, onUpdate, onAdd }) {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-bold">Products & Quantities</h2>
        <Button
          variant="secondary"
          size="sm"
          onClick={onAdd}
        >
          + Add Product
        </Button>
      </div>
      
      <div className="space-y-4">
        {products.map((product, i) => (
          <div key={i} className="p-4 bg-ios-gray-1 dark:bg-gray-800 rounded-ios-lg space-y-4">
            <p className="font-semibold">Product {i + 1}</p>
            
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              <Input
                label="Packs Ordered"
                type="number"
                value={product.packs_ordered}
                onChange={(e) => onUpdate(i, 'packs_ordered', parseInt(e.target.value) || 0)}
              />
              
              <Input
                label="Cost per Carton (USD)"
                type="number"
                step="0.01"
                value={product.supplier_cost_per_carton}
                onChange={(e) => onUpdate(i, 'supplier_cost_per_carton', parseFloat(e.target.value) || 0)}
              />
              
              <Input
                label="Length (cm)"
                type="number"
                value={product.carton_length_cm}
                onChange={(e) => onUpdate(i, 'carton_length_cm', parseFloat(e.target.value) || 0)}
              />
              
              <Input
                label="Width (cm)"
                type="number"
                value={product.carton_width_cm}
                onChange={(e) => onUpdate(i, 'carton_width_cm', parseFloat(e.target.value) || 0)}
              />
              
              <Input
                label="Height (cm)"
                type="number"
                value={product.carton_height_cm}
                onChange={(e) => onUpdate(i, 'carton_height_cm', parseFloat(e.target.value) || 0)}
              />
              
              <div>
                <label className="block text-sm font-semibold mb-2 text-gray-700 dark:text-gray-300">
                  CBM (Auto)
                </label>
                <div className="px-4 py-2.5 bg-ios-gray-2 dark:bg-gray-700 rounded-ios-lg font-mono text-sm">
                  {product.calculated_cbm.toFixed(4)}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

function StepThree({ data, onChange, products }) {
  const totalCBM = products.reduce((sum, p) => sum + p.calculated_cbm, 0)
  
  return (
    <div className="space-y-4">
      <h2 className="text-lg font-bold">Freight Costs</h2>
      
      <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-ios-lg">
        <p className="text-sm text-blue-900 dark:text-blue-300">
          <strong>Total CBM:</strong> {totalCBM.toFixed(4)} m³
        </p>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Input
          label="Indonesia Inland Freight (USD)"
          type="number"
          step="0.01"
          value={data.indonesia_inland_freight_usd}
          onChange={(e) => onChange({ ...data, indonesia_inland_freight_usd: parseFloat(e.target.value) || 0 })}
        />
        
        <Input
          label="Origin Handling (USD)"
          type="number"
          step="0.01"
          value={data.indonesia_origin_handling_usd}
          onChange={(e) => onChange({ ...data, indonesia_origin_handling_usd: parseFloat(e.target.value) || 0 })}
        />
        
        <Input
          label="Ocean Freight (USD)"
          type="number"
          step="0.01"
          value={data.ocean_freight_usd}
          onChange={(e) => onChange({ ...data, ocean_freight_usd: parseFloat(e.target.value) || 0 })}
        />
        
        <Input
          label="Marine Insurance (USD)"
          type="number"
          step="0.01"
          value={data.marine_insurance_usd}
          onChange={(e) => onChange({ ...data, marine_insurance_usd: parseFloat(e.target.value) || 0 })}
        />
      </div>
    </div>
  )
}

function StepFour({ data, onChange }) {
  return (
    <div className="space-y-4">
      <h2 className="text-lg font-bold">Clearing & Last Mile</h2>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Input
          label="Port Fees (MVR)"
          type="number"
          step="0.01"
          value={data.male_port_fees_mvr}
          onChange={(e) => onChange({ ...data, male_port_fees_mvr: parseFloat(e.target.value) || 0 })}
        />
        
        <Input
          label="Clearing Agent Fee (MVR)"
          type="number"
          step="0.01"
          value={data.clearing_agent_fee_mvr}
          onChange={(e) => onChange({ ...data, clearing_agent_fee_mvr: parseFloat(e.target.value) || 0 })}
        />
        
        <Input
          label="MIRA Duty (MVR)"
          type="number"
          step="0.01"
          value={data.mira_duty_mvr}
          onChange={(e) => onChange({ ...data, mira_duty_mvr: parseFloat(e.target.value) || 0 })}
        />
        
        <Input
          label="MPL Charges (MVR)"
          type="number"
          step="0.01"
          value={data.mpl_charges_mvr}
          onChange={(e) => onChange({ ...data, mpl_charges_mvr: parseFloat(e.target.value) || 0 })}
        />
        
        <Input
          label="Godown Charges (MVR)"
          type="number"
          step="0.01"
          value={data.godown_charges_mvr}
          onChange={(e) => onChange({ ...data, godown_charges_mvr: parseFloat(e.target.value) || 0 })}
        />
        
        <Input
          label="Local Transport (MVR)"
          type="number"
          step="0.01"
          value={data.local_transport_mvr}
          onChange={(e) => onChange({ ...data, local_transport_mvr: parseFloat(e.target.value) || 0 })}
        />
      </div>
    </div>
  )
}
