import { cn } from '../../lib/utils'

/**
 * Card Component (iOS 26 Style)
 * 
 * @param {Object} props
 * @param {React.ReactNode} props.header - Header content
 * @param {React.ReactNode} props.footer - Footer content
 * @param {boolean} props.padding - Apply padding to body
 * @param {boolean} props.hover - Hover effect
 */
export default function Card({
  children,
  header,
  footer,
  padding = true,
  hover = false,
  className,
  onClick,
}) {
  return (
    <div
      className={cn(
        'bg-white dark:bg-gray-900 rounded-ios-xl border border-ios-gray-3 dark:border-gray-700',
        'shadow-ios transition-all duration-200',
        hover && 'hover:shadow-ios-lg hover:scale-[1.01] cursor-pointer',
        onClick && 'cursor-pointer',
        className
      )}
      onClick={onClick}
    >
      {/* Header */}
      {header && (
        <div className="px-6 py-4 border-b border-ios-gray-3 dark:border-gray-700">
          {header}
        </div>
      )}
      
      {/* Body */}
      <div className={padding ? 'p-6' : ''}>
        {children}
      </div>
      
      {/* Footer */}
      {footer && (
        <div className="px-6 py-4 border-t border-ios-gray-3 dark:border-gray-700 bg-ios-gray-1 dark:bg-gray-800 rounded-b-ios-xl">
          {footer}
        </div>
      )}
    </div>
  )
}

/**
 * CardHeader - Flexible header component
 */
export function CardHeader({ title, subtitle, action, className }) {
  return (
    <div className={cn('flex items-start justify-between', className)}>
      <div>
        {title && (
          <h3 className="text-lg font-bold text-gray-900 dark:text-white">
            {title}
          </h3>
        )}
        {subtitle && (
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            {subtitle}
          </p>
        )}
      </div>
      {action && <div className="flex-shrink-0 ml-4">{action}</div>}
    </div>
  )
}
