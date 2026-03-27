import { PackageOpen } from 'lucide-react'
import { cn } from '../../lib/utils'

/**
 * EmptyState Component
 */
export default function EmptyState({
  icon: Icon = PackageOpen,
  title = 'No data found',
  description,
  action,
  className,
}) {
  return (
    <div className={cn('text-center py-12 px-6', className)}>
      <div className="mx-auto w-16 h-16 rounded-full bg-ios-gray-2 dark:bg-gray-800 flex items-center justify-center mb-4">
        <Icon className="w-8 h-8 text-ios-gray-5 dark:text-gray-500" />
      </div>
      
      <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
        {title}
      </h3>
      
      {description && (
        <p className="text-sm text-gray-500 dark:text-gray-400 mb-6 max-w-sm mx-auto">
          {description}
        </p>
      )}
      
      {action && <div>{action}</div>}
    </div>
  )
}
