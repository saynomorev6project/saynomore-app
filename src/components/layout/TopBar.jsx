import { useState } from 'react'
import { Search, Bell, Sun, Moon, Monitor, User } from 'lucide-react'
import { useIsMobile } from '../../hooks'
import useThemeStore from '../../store/themeStore'
import useAuthStore from '../../store/authStore'
import { cn } from '../../lib/utils'

/**
 * TopBar - Header Navigation
 */
export default function TopBar() {
  const isMobile = useIsMobile()
  const { theme, setTheme, isDark } = useThemeStore()
  const { profile } = useAuthStore()
  const [showUserMenu, setShowUserMenu] = useState(false)
  const [showThemeMenu, setShowThemeMenu] = useState(false)
  
  const themeOptions = [
    { value: 'light', label: 'Light', icon: Sun },
    { value: 'dark', label: 'Dark', icon: Moon },
    { value: 'system', label: 'System', icon: Monitor },
  ]
  
  return (
    <header className={cn(
      'fixed top-0 z-30 h-16 bg-white dark:bg-gray-900 border-b border-ios-gray-3 dark:border-gray-700',
      'transition-all duration-200',
      isMobile ? 'left-0 right-0' : 'left-64 right-0'
    )}>
      <div className="h-full px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
        {/* Search Bar */}
        <div className="flex-1 max-w-lg">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search..."
              className="w-full pl-10 pr-4 py-2 rounded-ios-lg bg-ios-gray-2 dark:bg-gray-800 border border-transparent focus:border-ios-blue dark:focus:border-ios-blue-dark focus:ring-2 focus:ring-ios-blue/20 text-sm transition-all"
            />
          </div>
        </div>
        
        {/* Actions */}
        <div className="flex items-center gap-2">
          {/* Theme Toggle */}
          <div className="relative">
            <button
              onClick={() => setShowThemeMenu(!showThemeMenu)}
              className="p-2 hover:bg-ios-gray-2 dark:hover:bg-gray-800 rounded-ios-lg transition-colors"
              title={`Theme: ${theme}`}
            >
              {theme === 'light' && <Sun className="w-5 h-5 text-gray-700 dark:text-gray-300" />}
              {theme === 'dark' && <Moon className="w-5 h-5 text-gray-700 dark:text-gray-300" />}
              {theme === 'system' && <Monitor className="w-5 h-5 text-gray-700 dark:text-gray-300" />}
            </button>
            
            {/* Theme Dropdown */}
            {showThemeMenu && (
              <>
                <div 
                  className="fixed inset-0 z-10" 
                  onClick={() => setShowThemeMenu(false)}
                />
                <div className="absolute right-0 mt-2 w-48 bg-white dark:bg-gray-800 rounded-ios-xl shadow-ios-lg border border-ios-gray-3 dark:border-gray-700 py-2 z-20">
                  {themeOptions.map((option) => (
                    <button
                      key={option.value}
                      onClick={() => {
                        setTheme(option.value)
                        setShowThemeMenu(false)
                      }}
                      className={cn(
                        'w-full flex items-center gap-3 px-4 py-2 text-sm transition-colors',
                        theme === option.value
                          ? 'bg-ios-blue text-white'
                          : 'text-gray-700 dark:text-gray-300 hover:bg-ios-gray-2 dark:hover:bg-gray-700'
                      )}
                    >
                      <option.icon className="w-4 h-4" />
                      {option.label}
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>
          
          {/* Notifications */}
          <button className="relative p-2 hover:bg-ios-gray-2 dark:hover:bg-gray-800 rounded-ios-lg transition-colors">
            <Bell className="w-5 h-5 text-gray-700 dark:text-gray-300" />
            <span className="absolute top-1 right-1 w-2 h-2 bg-ios-red rounded-full" />
          </button>
          
          {/* User Menu */}
          <div className="relative">
            <button
              onClick={() => setShowUserMenu(!showUserMenu)}
              className="flex items-center gap-2 p-2 hover:bg-ios-gray-2 dark:hover:bg-gray-800 rounded-ios-lg transition-colors"
            >
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-ios-blue to-ios-blue-dark flex items-center justify-center text-white text-sm font-semibold">
                {profile?.full_name?.[0] || 'U'}
              </div>
              {!isMobile && (
                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                  {profile?.full_name || 'User'}
                </span>
              )}
            </button>
            
            {/* User Dropdown - handled in Sidebar on desktop, could add mobile menu here */}
          </div>
        </div>
      </div>
    </header>
  )
}
