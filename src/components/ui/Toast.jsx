import { X, CheckCircle2, AlertCircle, Info, AlertTriangle } from 'lucide-react'
import useToastStore from '../../store/toastStore'
import { cn } from '../../lib/utils'

export default function ToastContainer() {
  const { toasts, removeToast } = useToastStore()
  
  const icons = {
    success: CheckCircle2,
    error: AlertCircle,
    warning: AlertTriangle,
    info: Info,
  }
  
  const colors = {
    success: 'bg-ios-green dark:bg-ios-green-dark text-white',
    error: 'bg-ios-red dark:bg-ios-red-dark text-white',
    warning: 'bg-ios-orange dark:bg-ios-orange-dark text-white',
    info: 'bg-ios-blue dark:bg-ios-blue-dark text-white',
  }
  
  if (toasts.length === 0) return null
  
  return (
    <div className="fixed top-safe right-4 z-50 space-y-2 max-w-sm pointer-events-none">
      {toasts.map((toast) => {
        const Icon = icons[toast.type]
        
        return (
          <div
            key={toast.id}
            className={cn(
              'pointer-events-auto',
              colors[toast.type],
              'px-4 py-3 rounded-ios-xl shadow-ios-2xl',
              'animate-slide-down',
              'flex items-center gap-3'
            )}
          >
            <Icon className="w-5 h-5 flex-shrink-0" />
            <p className="flex-1 text-sm font-medium">{toast.message}</p>
            {toast.action && (
              <button
                onClick={toast.onAction}
                className="px-3 py-1 text-sm font-semibold bg-white/20 hover:bg-white/30 rounded-ios transition-colors"
              >
                {toast.action}
              </button>
            )}
            <button
              onClick={() => removeToast(toast.id)}
              className="p-1 hover:bg-white/20 rounded transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )
      })}
    </div>
  )
}
