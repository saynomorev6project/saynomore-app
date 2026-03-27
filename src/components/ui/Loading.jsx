import { cn } from '../../lib/utils'

/**
 * Loading Spinner Component
 */
export default function Loading({ 
  size = 'md', 
  fullScreen = false,
  text = null,
  className 
}) {
  const sizes = {
    sm: 'w-4 h-4 border-2',
    md: 'w-8 h-8 border-4',
    lg: 'w-12 h-12 border-4',
    xl: 'w-16 h-16 border-[6px]',
  }
  
  const spinner = (
    <div className={cn('flex flex-col items-center justify-center gap-3', className)}>
      <div 
        className={cn(
          sizes[size],
          'border-ios-gray-3 dark:border-gray-600',
          'border-t-ios-blue dark:border-t-ios-blue-dark',
          'rounded-full animate-spin'
        )}
      />
      {text && (
        <p className="text-sm text-gray-500 dark:text-gray-400 font-medium">
          {text}
        </p>
      )}
    </div>
  )
  
  if (fullScreen) {
    return (
      <div className="fixed inset-0 flex items-center justify-center bg-white/80 dark:bg-black/80 backdrop-blur-sm z-50">
        {spinner}
      </div>
    )
  }
  
  return spinner
}

/**
 * Skeleton Loader for content placeholders
 */
export function Skeleton({ className, ...props }) {
  return (
    <div
      className={cn(
        'animate-pulse rounded-ios bg-ios-gray-2 dark:bg-gray-800',
        className
      )}
      {...props}
    />
  )
}
