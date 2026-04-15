import { useEffect } from 'react'
import { Outlet, Navigate } from 'react-router-dom'
import { cn } from '../../lib/utils'
import { useIsMobile } from '../../hooks'
import useThemeStore from '../../store/themeStore'
import useAuthStore from '../../store/authStore'
import Sidebar from './Sidebar'
import BottomNav from './BottomNav'
import TopBar from './TopBar'
import ToastContainer from '../ui/Toast'

/**
 * AppLayout - Main application wrapper
 * Handles platform detection, theme, auth, navigation
 * Note: auth initialization happens in main.jsx; don't call initAuth() here
 * or it will cause an infinite loading loop with ProtectedRoute.
 */
export default function AppLayout() {
  const isMobile = useIsMobile()
  const { initialize: initTheme } = useThemeStore()
  const { isLoading, isAuthenticated } = useAuthStore()

  useEffect(() => {
    initTheme()
  }, [initTheme])

  if (isLoading) {
    return null
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />
  }

  return (
    <div className="min-h-screen bg-ios-gray-1 dark:bg-black">
      {/* Desktop: Fixed left sidebar */}
      {!isMobile && <Sidebar />}

      {/* Top bar (all devices) */}
      <TopBar />

      {/* Main content area */}
      <main
        className={cn(
          'min-h-screen transition-all duration-200',
          isMobile
            ? 'pt-16 pb-20'
            : 'ml-64 pt-16'
        )}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <Outlet />
        </div>
      </main>

      {/* Mobile: Fixed bottom navigation */}
      {isMobile && <BottomNav />}

      {/* Toast notifications (all devices) */}
      <ToastContainer />
    </div>
  )
}
