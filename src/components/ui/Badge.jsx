import { cn } from '../../lib/utils'

/**
 * Badge Component
 */
export default function Badge({
  children,
  variant = 'default',
  size = 'md',
  className,
}) {
  const variants = {
    default: 'bg-ios-gray-2 dark:bg-gray-700 text-gray-700 dark:text-gray-300',
    primary: 'bg-ios-blue/10 dark:bg-ios-blue-dark/20 text-ios-blue dark:text-ios-blue-dark',
    success: 'bg-ios-green/10 dark:bg-ios-green-dark/20 text-ios-green dark:text-ios-green-dark',
    danger: 'bg-ios-red/10 dark:bg-ios-red-dark/20 text-ios-red dark:text-ios-red-dark',
    warning: 'bg-ios-orange/10 dark:bg-ios-orange-dark/20 text-ios-orange dark:text-ios-orange-dark',
    info: 'bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400',
    green: 'bg-green-50 dark:bg-green-900/20 text-green-600 dark:text-green-400',
    orange: 'bg-orange-50 dark:bg-orange-900/20 text-orange-600 dark:text-orange-400',
    red: 'bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400',
    blue: 'bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400',
    gray: 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400',
  }
  
  const sizes = {
    sm: 'px-2 py-0.5 text-xs',
    md: 'px-2.5 py-1 text-xs',
    lg: 'px-3 py-1.5 text-sm',
  }
  
  return (
    <span
      className={cn(
        'inline-flex items-center justify-center font-semibold rounded-full',
        variants[variant],
        sizes[size],
        className
      )}
    >
      {children}
    </span>
  )
}
