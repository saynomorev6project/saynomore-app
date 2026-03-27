import { forwardRef } from 'react'
import { ChevronDown, AlertCircle } from 'lucide-react'
import { cn } from '../../lib/utils'

/**
 * Select Component
 */
const Select = forwardRef(({
  label,
  error,
  hint,
  options = [],
  placeholder = 'Select...',
  required = false,
  className,
  ...props
}, ref) => {
  return (
    <div className="w-full">
      {/* Label */}
      {label && (
        <label className="block text-sm font-semibold mb-2 text-gray-700 dark:text-gray-300">
          {label}
          {required && <span className="text-ios-red ml-1">*</span>}
        </label>
      )}
      
      {/* Select Container */}
      <div className="relative">
        <select
          ref={ref}
          className={cn(
            'w-full px-4 py-2.5 pr-10 rounded-ios-lg appearance-none',
            'bg-ios-gray-2 dark:bg-ios-fill-1-dark',
            'border border-ios-gray-3 dark:border-gray-600',
            'text-gray-900 dark:text-white',
            'focus:outline-none focus:ring-2 focus:ring-ios-blue/30 dark:focus:ring-ios-blue-dark/30 focus:border-ios-blue dark:focus:border-ios-blue-dark',
            'transition-all duration-200',
            'disabled:opacity-50 disabled:cursor-not-allowed',
            error && 'border-ios-red dark:border-ios-red-dark focus:ring-ios-red/30 focus:border-ios-red',
            className
          )}
          {...props}
        >
          {placeholder && (
            <option value="" disabled>
              {placeholder}
            </option>
          )}
          {options.map((option) => (
            <option 
              key={option.value} 
              value={option.value}
              disabled={option.disabled}
            >
              {option.label}
            </option>
          ))}
        </select>
        
        {/* Chevron Icon */}
        <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none">
          <ChevronDown className="w-5 h-5 text-gray-500 dark:text-gray-400" />
        </div>
      </div>
      
      {/* Error Message */}
      {error && (
        <p className="mt-1.5 text-sm text-ios-red dark:text-ios-red-dark flex items-center gap-1">
          <AlertCircle className="w-4 h-4 flex-shrink-0" />
          {error}
        </p>
      )}
      
      {/* Hint Text */}
      {hint && !error && (
        <p className="mt-1.5 text-sm text-gray-500 dark:text-gray-400">
          {hint}
        </p>
      )}
    </div>
  )
})

Select.displayName = 'Select'
export default Select
