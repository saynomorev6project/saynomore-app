import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { 
  Package, Ship, TrendingUp, AlertTriangle, 
  Plus, ArrowRight, Warehouse, ShoppingCart 
} from 'lucide-react'
import Card, { CardHeader } from '../../components/ui/Card'
import Button from '../../components/ui/Button'
import Badge from '../../components/ui/Badge'
import Loading from '../../components/ui/Loading'
import EmptyState from '../../components/ui/EmptyState'
import { formatCurrency, formatRelativeDate } from '../../lib/utils'
import { supabase } from '../../lib/supabase'

/**
 * Dashboard Page
 */
export default function Dashboard() {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(true)
  const [stats, setStats] = useState({
    totalStockValue: 0,
    shipmentsInTransit: 0,
    avgMargin: 0,
    lowStockCount: 0,
  })
  const [recentShipments, setRecentShipments] = useState([])
  const [lowStockItems, setLowStockItems] = useState([])
  
  useEffect(() => {
    loadDashboardData()
  }, [])
  
  const loadDashboardData = async () => {
    try {
      setLoading(true)
      
      // Fetch inventory value
      const { data: inventory } = await supabase
        .from('inventory_batches')
        .select('quantity_available, landed_cost_per_unit')
      
      const totalValue = inventory?.reduce((sum, item) => 
        sum + (item.quantity_available * item.landed_cost_per_unit), 0
      ) || 0
      
      // Fetch shipments in transit
      const { data: shipments } = await supabase
        .from('shipments')
        .select('*')
        .in('status', ['in_transit', 'port_arrived', 'customs_clearance'])
        .order('shipment_date', { ascending: false })
        .limit(5)
      
      // Fetch low stock items
      const { data: lowStock } = await supabase
        .from('inventory_batches')
        .select(`
          *,
          sku:skus(sku_code, product_name)
        `)
        .lt('quantity_available', 20)
        .order('quantity_available', { ascending: true })
        .limit(5)
      
      setStats({
        totalStockValue: totalValue,
        shipmentsInTransit: shipments?.length || 0,
        avgMargin: 38.4, // Calculate from actual data
        lowStockCount: lowStock?.length || 0,
      })
      
      setRecentShipments(shipments || [])
      setLowStockItems(lowStock || [])
      
    } catch (error) {
      console.error('Error loading dashboard:', error)
    } finally {
      setLoading(false)
    }
  }
  
  if (loading) {
    return <Loading fullScreen text="Loading dashboard..." />
  }
  
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            Dashboard
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            Import business overview — {new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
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
      
      {/* Key Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          icon={Package}
          label="Total Stock Value"
          value={formatCurrency(stats.totalStockValue)}
          subtitle="At landed cost"
          trend="+12% vs last shipment"
          trendUp
        />
        
        <StatCard
          icon={Ship}
          label="Shipments In Transit"
          value={stats.shipmentsInTransit.toString()}
          subtitle={stats.shipmentsInTransit > 0 ? 'Track below' : 'All delivered'}
          trend="→"
        />
        
        <StatCard
          icon={TrendingUp}
          label="Avg Gross Margin"
          value={`${stats.avgMargin}%`}
          subtitle="Across all SKUs"
          trend="+2.1% vs target"
          trendUp
        />
        
        <StatCard
          icon={AlertTriangle}
          label="Low Stock Items"
          value={stats.lowStockCount.toString()}
          subtitle="Below 20 units"
          trend="⚠ Reorder needed"
          warning
        />
      </div>
      
      {/* Alerts */}
      {lowStockItems.length > 0 && (
        <div className="bg-orange-50 dark:bg-orange-900/20 border border-orange-200 dark:border-orange-900/30 rounded-ios-xl p-4">
          <div className="flex gap-3">
            <AlertTriangle className="w-5 h-5 text-orange-600 dark:text-orange-400 flex-shrink-0 mt-0.5" />
            <div className="flex-1">
              <h3 className="font-semibold text-orange-900 dark:text-orange-300 mb-1">
                Low Stock Alert
              </h3>
              <p className="text-sm text-orange-700 dark:text-orange-400">
                {lowStockItems.length} SKU{lowStockItems.length > 1 ? 's' : ''} below reorder threshold. 
                Consider creating a new shipment.
              </p>
            </div>
          </div>
        </div>
      )}
      
      {/* Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Shipments */}
        <Card
          header={
            <CardHeader
              title="Recent Shipments"
              action={
                <Button
                  variant="ghost"
                  size="sm"
                  rightIcon={<ArrowRight className="w-4 h-4" />}
                  onClick={() => navigate('/costing')}
                >
                  View All
                </Button>
              }
            />
          }
        >
          {recentShipments.length === 0 ? (
            <EmptyState
              icon={Ship}
              title="No shipments"
              description="Create your first shipment to start tracking costs"
              action={
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => navigate('/costing/new')}
                >
                  Create Shipment
                </Button>
              }
            />
          ) : (
            <div className="space-y-3">
              {recentShipments.map((shipment) => (
                <div
                  key={shipment.id}
                  className="flex items-center justify-between p-3 bg-ios-gray-1 dark:bg-gray-800 rounded-ios-lg hover:bg-ios-gray-2 dark:hover:bg-gray-700 transition-colors cursor-pointer"
                  onClick={() => navigate(`/costing/${shipment.id}`)}
                >
                  <div>
                    <p className="font-mono text-sm font-semibold">
                      {shipment.reference_number}
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      {formatRelativeDate(shipment.shipment_date)}
                    </p>
                  </div>
                  
                  <Badge variant={getStatusColor(shipment.status)}>
                    {shipment.status}
                  </Badge>
                </div>
              ))}
            </div>
          )}
        </Card>
        
        {/* Low Stock Items */}
        <Card
          header={
            <CardHeader
              title="Low Stock Items"
              subtitle="Below 20 units"
              action={
                <Button
                  variant="ghost"
                  size="sm"
                  rightIcon={<ArrowRight className="w-4 h-4" />}
                  onClick={() => navigate('/inventory')}
                >
                  View All
                </Button>
              }
            />
          }
        >
          {lowStockItems.length === 0 ? (
            <EmptyState
              icon={Package}
              title="All stock levels healthy"
              description="No items below reorder threshold"
            />
          ) : (
            <div className="space-y-3">
              {lowStockItems.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between p-3 bg-ios-gray-1 dark:bg-gray-800 rounded-ios-lg"
                >
                  <div className="flex-1">
                    <p className="text-sm font-medium">
                      {item.sku?.product_name}
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-400 font-mono">
                      {item.sku?.sku_code}
                    </p>
                  </div>
                  
                  <div className="text-right">
                    <p className="text-sm font-semibold text-orange-600 dark:text-orange-400">
                      {item.quantity_available} units
                    </p>
                    <p className="text-xs text-gray-500">
                      {item.quantity_available < 10 ? 'Critical' : 'Low'}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
      
      {/* Quick Actions */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <QuickAction
          icon={Ship}
          title="New Shipment"
          description="Import costing"
          onClick={() => navigate('/costing/new')}
        />
        <QuickAction
          icon={Package}
          title="Manage SKUs"
          description="Products catalog"
          onClick={() => navigate('/skus')}
        />
        <QuickAction
          icon={ShoppingCart}
          title="New Sale"
          description="Create invoice"
          onClick={() => navigate('/sales/new')}
        />
        <QuickAction
          icon={Warehouse}
          title="Inventory"
          description="Stock levels"
          onClick={() => navigate('/inventory')}
        />
      </div>
    </div>
  )
}

// Helper Components
function StatCard({ icon: Icon, label, value, subtitle, trend, trendUp, warning }) {
  return (
    <Card>
      <div className="flex items-start justify-between mb-3">
        <div className="p-2 bg-ios-gray-1 dark:bg-gray-800 rounded-ios-lg">
          <Icon className="w-5 h-5 text-gray-600 dark:text-gray-400" />
        </div>
      </div>
      
      <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-2">
        {label}
      </p>
      
      <p className="text-2xl font-bold text-gray-900 dark:text-white mb-1">
        {value}
      </p>
      
      <p className="text-sm text-gray-500 dark:text-gray-400 mb-2">
        {subtitle}
      </p>
      
      {trend && (
        <p className={`text-sm font-semibold ${
          warning ? 'text-orange-600' : trendUp ? 'text-green-600' : 'text-gray-500'
        }`}>
          {trend}
        </p>
      )}
    </Card>
  )
}

function QuickAction({ icon: Icon, title, description, onClick }) {
  return (
    <button
      onClick={onClick}
      className="p-4 bg-white dark:bg-gray-900 border border-ios-gray-3 dark:border-gray-700 rounded-ios-xl hover:shadow-ios-lg hover:scale-[1.02] transition-all text-left"
    >
      <Icon className="w-8 h-8 text-ios-blue dark:text-ios-blue-dark mb-3" />
      <h3 className="font-semibold text-gray-900 dark:text-white mb-1">
        {title}
      </h3>
      <p className="text-sm text-gray-500 dark:text-gray-400">
        {description}
      </p>
    </button>
  )
}

function getStatusColor(status) {
  const colors = {
    draft: 'gray',
    ordered: 'blue',
    in_transit: 'blue',
    port_arrived: 'orange',
    customs_clearance: 'orange',
    cleared: 'green',
    delivered: 'green',
    cancelled: 'red',
  }
  return colors[status] || 'gray'
}
