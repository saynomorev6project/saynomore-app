import { NavLink, useLocation } from 'react-router-dom'
import { LayoutDashboard, Package, Ship, ShoppingCart, Menu } from 'lucide-react'
import { cn } from '../../lib/utils'

/**
 * BottomNav - Mobile Bottom Tab Navigation
 */
export default function BottomNav() {
  const location = useLocation()
  
  const tabs = [
    { name: 'Dashboard', href: '/', icon: LayoutDashboard, exact: true },
    { name: 'Products', href: '/skus', icon: Package },
    { name: 'Costing', href: '/costing', icon: Ship },
    { name: 'Sales', href: '/sales', icon: ShoppingCart },
    { name: 'More', href: '/settings', icon: Menu },
  ]
  
  return (
    <div className="fixed bottom-0 inset-x-0 z-40 bg-white dark:bg-gray-900 border-t border-ios-gray-3 dark:border-gray-700 pb-safe">
      <nav className="flex items-center justify-around h-16">
        {tabs.map((tab) => {
          const isActive = tab.exact 
            ? location.pathname === tab.href
            : location.pathname.startsWith(tab.href)
          
          return (
            <NavLink
              key={tab.href}
              to={tab.href}
              className={cn(
                'flex flex-col items-center justify-center gap-1 flex-1 h-full transition-colors',
                isActive
                  ? 'text-ios-blue dark:text-ios-blue-dark'
                  : 'text-gray-500 dark:text-gray-400 active:text-gray-700 dark:active:text-gray-300'
              )}
            >
              <tab.icon className="w-6 h-6" />
              <span className="text-xs font-medium">{tab.name}</span>
              
              {/* iOS Active Indicator */}
              {isActive && (
                <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-12 h-1 bg-ios-blue dark:bg-ios-blue-dark rounded-full" />
              )}
            </NavLink>
          )
        })}
      </nav>
    </div>
  )
}
