import { useEffect } from 'react'
import { X } from 'lucide-react'
import { useScrollLock, useEscapeKey } from '../../hooks'
import { cn } from '../../lib/utils'

/**
 * Modal Component (iOS Sheet Style)
 */
export default function Modal({
  isOpen,
  onClose,
  title,
  subtitle,
  children,
  footer,
  size = 'md', // sm, md, lg, xl, full
  closeOnBackdrop = true,
}) {
  useScrollLock(isOpen)
  useEscapeKey(() => isOpen && closeOnBackdrop && onClose())
  
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = ''
    }
  }, [isOpen])
  
  if (!isOpen) return null
  
  const sizes = {
    sm: 'max-w-md',
    md: 'max-w-2xl',
    lg: 'max-w-4xl',
    xl: 'max-w-6xl',
    full: 'max-w-full mx-4',
  }
  
  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/40 backdrop-blur-sm animate-fade-in" 
        onClick={closeOnBackdrop ? onClose : undefined}
      />
      
      {/* Modal */}
      <div 
        className={cn(
          'relative w-full bg-white dark:bg-gray-900 rounded-t-ios-2xl sm:rounded-ios-2xl',
          'shadow-ios-2xl max-h-[90vh] overflow-hidden',
          'animate-slide-up sm:animate-scale-in',
          sizes[size]
        )}
      >
        {/* Header */}
        <div className="sticky top-0 z-10 bg-white dark:bg-gray-900 border-b border-ios-gray-3 dark:border-gray-700 px-6 py-4">
          <div className="flex items-start justify-between">
            <div className="flex-1 pr-8">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                {title}
              </h2>
              {subtitle && (
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                  {subtitle}
                </p>
              )}
            </div>
            <button
              onClick={onClose}
              className="flex-shrink-0 p-2 hover:bg-ios-gray-2 dark:hover:bg-gray-800 rounded-full transition-colors"
            >
              <X className="w-5 h-5 text-gray-500" />
            </button>
          </div>
        </div>
        
        {/* Body */}
        <div className="overflow-y-auto max-h-[calc(90vh-140px)] p-6">
          {children}
        </div>
        
        {/* Footer */}
        {footer && (
          <div className="sticky bottom-0 bg-white dark:bg-gray-900 border-t border-ios-gray-3 dark:border-gray-700 px-6 py-4">
            {footer}
          </div>
        )}
      </div>
    </div>
  )
}
