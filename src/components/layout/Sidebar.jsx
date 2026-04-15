import { NavLink } from 'react-router-dom'
import { 
  LayoutDashboard, 
  Package, 
  Users, 
  Warehouse, 
  Ship, 
  ShoppingCart,
  BarChart3,
  Settings,
  LogOut,
  Building2
} from 'lucide-react'
import useAuthStore from '../../store/authStore'
import { cn } from '../../lib/utils'

/**
 * Sidebar - Desktop Navigation
 */
export default function Sidebar() {
  const { profile, signOut } = useAuthStore()
  
  const navigation = [
    { name: 'Dashboard', href: '/', icon: LayoutDashboard, exact: true },
    { 
      name: 'Master Data', 
      icon: Building2,
      children: [
        { name: 'Suppliers', href: '/suppliers', icon: Users },
        { name: 'SKUs', href: '/skus', icon: Package },
        { name: 'Godowns', href: '/godowns', icon: Warehouse },
        { name: 'Customers', href: '/customers', icon: Users },
      ]
    },
    { name: 'Import Costing', href: '/costing', icon: Ship },
    { name: 'Inventory', href: '/inventory', icon: Package },
    { name: 'Sales', href: '/sales', icon: ShoppingCart },
    {
      name: 'Reports',
      icon: BarChart3,
      children: [
        { name: 'Profit & Loss', href: '/reports/pl', icon: BarChart3 },
        { name: 'AR Aging', href: '/reports/ar', icon: BarChart3 },
      ]
    },
    { name: 'Settings', href: '/settings', icon: Settings },
  ]
  
  const handleSignOut = async () => {
    await signOut()
    window.location.href = '/login'
  }
  
  return (
    <div className="fixed inset-y-0 left-0 w-64 bg-white dark:bg-gray-900 border-r border-ios-gray-3 dark:border-gray-700 flex flex-col z-40">
      {/* Logo */}
      <div className="h-16 flex items-center px-6 border-b border-ios-gray-3 dark:border-gray-700">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-ios-lg bg-gradient-to-br from-[#1a472a] to-[#2d7a47] flex items-center justify-center">
            <Ship className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-gray-900 dark:text-white">
              SAYNOMORE
            </h1>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              Import Manager
            </p>
          </div>
        </div>
      </div>
      
      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-1">
        {navigation.map((item) => (
          item.children ? (
            <div key={item.name}>
              <div className="px-3 py-2 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                {item.name}
              </div>
              {item.children.map((child) => (
                <NavLink
                  key={child.href}
                  to={child.href}
                  className={({ isActive }) =>
                    cn(
                      'flex items-center gap-3 px-3 py-2 rounded-ios-lg text-sm font-medium transition-colors',
                      isActive
                        ? 'bg-ios-blue dark:bg-ios-blue-dark text-white'
                        : 'text-gray-700 dark:text-gray-300 hover:bg-ios-gray-2 dark:hover:bg-gray-800'
                    )
                  }
                >
                  <child.icon className="w-5 h-5" />
                  {child.name}
                </NavLink>
              ))}
            </div>
          ) : (
            <NavLink
              key={item.href}
              to={item.href}
              end={item.exact}
              className={({ isActive }) =>
                cn(
                  'flex items-center gap-3 px-3 py-2 rounded-ios-lg text-sm font-medium transition-colors',
                  isActive
                    ? 'bg-ios-blue dark:bg-ios-blue-dark text-white'
                    : 'text-gray-700 dark:text-gray-300 hover:bg-ios-gray-2 dark:hover:bg-gray-800'
                )
              }
            >
              <item.icon className="w-5 h-5" />
              {item.name}
            </NavLink>
          )
        ))}
      </nav>
      
      {/* User Profile */}
      <div className="p-4 border-t border-ios-gray-3 dark:border-gray-700">
        <div className="flex items-center gap-3 mb-3">
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-ios-blue to-ios-blue-dark flex items-center justify-center text-white font-semibold">
            {profile?.full_name?.[0] || 'U'}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
              {profile?.full_name || 'User'}
            </p>
            <p className="text-xs text-gray-500 dark:text-gray-400 truncate">
              {profile?.role || 'viewer'}
            </p>
          </div>
        </div>
        
        <button
          onClick={handleSignOut}
          className="w-full flex items-center justify-center gap-2 px-3 py-2 text-sm font-medium text-ios-red hover:bg-ios-red/10 rounded-ios-lg transition-colors"
        >
          <LogOut className="w-4 h-4" />
          Sign Out
        </button>
      </div>
    </div>
  )
}
