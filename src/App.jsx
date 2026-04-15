import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import useAuthStore from './store/authStore'
import Loading from './components/ui/Loading'

// Layouts
import AppLayout from './components/layout/AppLayout'

// Auth
import Login from './pages/auth/Login'

// Dashboard
import Dashboard from './pages/dashboard/Dashboard'

// Master Data
import Suppliers from './pages/suppliers/Suppliers'
import SKUs from './pages/skus/SKUs'
import Customers from './pages/customers/Customers'

// Costing / Supply Chain
import CostingList from './pages/costing/CostingList'
import CostingDetail from './pages/costing/CostingDetail'
import ImportCosting from './pages/costing/ImportCosting'

// Inventory
import Inventory from './pages/inventory/Inventory'

// Sales
import SalesList from './pages/sales/SalesList'
import NewSale from './pages/sales/NewSale'
import SaleDetail from './pages/sales/SaleDetail'

// Reports
import PLReport from './pages/reports/PLReport'
import ARReport from './pages/reports/ARReport'

// Placeholder for Godowns (pre-seeded, view-only)
import { Warehouse, Settings, Users } from 'lucide-react'

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public */}
        <Route path="/login" element={<Login />} />

        {/* Protected */}
        <Route path="/" element={<ProtectedRoute><AppLayout /></ProtectedRoute>}>
          <Route index element={<Dashboard />} />

          {/* Master Data */}
          <Route path="suppliers" element={<Suppliers />} />
          <Route path="skus" element={<SKUs />} />
          <Route path="godowns" element={<PlaceholderPage title="Godowns" icon={Warehouse} note="Pre-seeded. Contact admin to add godowns." />} />
          <Route path="customers" element={<Customers />} />

          {/* Costing / Supply Chain */}
          <Route path="costing" element={<CostingList />} />
          <Route path="costing/new" element={<ImportCosting />} />
          <Route path="costing/:id" element={<CostingDetail />} />

          {/* Inventory */}
          <Route path="inventory" element={<Inventory />} />

          {/* Sales */}
          <Route path="sales" element={<SalesList />} />
          <Route path="sales/new" element={<NewSale />} />
          <Route path="sales/:id" element={<SaleDetail />} />

          {/* Reports */}
          <Route path="reports" element={<Navigate to="/reports/pl" replace />} />
          <Route path="reports/pl" element={<PLReport />} />
          <Route path="reports/ar" element={<ARReport />} />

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

function PlaceholderPage({ title, icon: Icon, note }) {
  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] text-center px-4">
      <div className="w-16 h-16 rounded-full bg-ios-gray-2 dark:bg-gray-800 flex items-center justify-center mb-4">
        <Icon className="w-8 h-8 text-gray-400" />
      </div>
      <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">{title}</h1>
      <p className="text-gray-500 dark:text-gray-400 mb-4 max-w-sm">
        {note || 'This section is coming soon.'}
      </p>
    </div>
  )
}
