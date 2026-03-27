import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import useAuthStore from './store/authStore'
import Loading from './components/ui/Loading'

// Layouts
import AppLayout from './components/layout/AppLayout'

// Pages
import Login from './pages/auth/Login'
import Dashboard from './pages/dashboard/Dashboard'
import ImportCosting from './pages/costing/ImportCosting'

// Placeholder pages (to be created)
import { Package, Building2, Users, Warehouse, BarChart3, Settings } from 'lucide-react'

/**
 * Main App Component with Routing
 */
export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public Routes */}
        <Route path="/login" element={<Login />} />
        
        {/* Protected Routes */}
        <Route path="/" element={<ProtectedRoute><AppLayout /></ProtectedRoute>}>
          <Route index element={<Dashboard />} />
          
          {/* Master Data */}
          <Route path="suppliers" element={<PlaceholderPage title="Suppliers" icon={Users} />} />
          <Route path="skus" element={<PlaceholderPage title="SKUs" icon={Package} />} />
          <Route path="godowns" element={<PlaceholderPage title="Godowns" icon={Warehouse} />} />
          <Route path="customers" element={<PlaceholderPage title="Customers" icon={Users} />} />
          
          {/* Costing */}
          <Route path="costing/new" element={<ImportCosting />} />
          <Route path="costing" element={<PlaceholderPage title="Shipments" icon={Package} />} />
          <Route path="costing/:id" element={<PlaceholderPage title="Shipment Detail" icon={Package} />} />
          
          {/* Inventory */}
          <Route path="inventory" element={<PlaceholderPage title="Inventory" icon={Warehouse} />} />
          
          {/* Sales */}
          <Route path="sales/new" element={<PlaceholderPage title="New Sale" icon={Package} />} />
          <Route path="sales" element={<PlaceholderPage title="Sales" icon={Package} />} />
          <Route path="sales/:id" element={<PlaceholderPage title="Sale Detail" icon={Package} />} />
          
          {/* Reports */}
          <Route path="reports" element={<PlaceholderPage title="Reports" icon={BarChart3} />} />
          <Route path="reports/pl" element={<PlaceholderPage title="Profit & Loss" icon={BarChart3} />} />
          <Route path="reports/ar" element={<PlaceholderPage title="AR Aging" icon={BarChart3} />} />
          
          {/* Settings */}
          <Route path="settings" element={<PlaceholderPage title="Settings" icon={Settings} />} />
          <Route path="settings/users" element={<PlaceholderPage title="User Management" icon={Users} />} />
          <Route path="settings/rates" element={<PlaceholderPage title="Exchange Rates" icon={Settings} />} />
        </Route>
        
        {/* 404 */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}

/**
 * Protected Route Wrapper
 */
function ProtectedRoute({ children }) {
  const { isAuthenticated, isLoading } = useAuthStore()
  
  if (isLoading) {
    return <Loading fullScreen text="Checking authentication..." />
  }
  
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />
  }
  
  return children
}

/**
 * Placeholder Page Component
 * Used for routes that haven't been fully built yet
 */
function PlaceholderPage({ title, icon: Icon }) {
  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] text-center">
      <div className="w-16 h-16 rounded-full bg-ios-gray-2 dark:bg-gray-800 flex items-center justify-center mb-4">
        <Icon className="w-8 h-8 text-gray-400" />
      </div>
      <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
        {title}
      </h1>
      <p className="text-gray-500 dark:text-gray-400 mb-6 max-w-md">
        This page is under construction. The functionality will be available soon.
      </p>
      <div className="px-4 py-2 bg-blue-50 dark:bg-blue-900/20 rounded-ios-lg text-sm text-blue-700 dark:text-blue-300">
        Core foundation is complete. UI pages are being built systematically.
      </div>
    </div>
  )
}
