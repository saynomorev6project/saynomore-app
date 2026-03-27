import { forwardRef } from 'react'
import { AlertCircle } from 'lucide-react'
import { cn } from '../../lib/utils'

/**
 * Input Component (iOS 26 Style)
 * 
 * @param {Object} props
 * @param {string} props.label - Input label
 * @param {string} props.error - Error message
 * @param {string} props.hint - Helper text
 * @param {React.ReactNode} props.prefix - Icon/text before input
 * @param {React.ReactNode} props.suffix - Icon/text after input
 * @param {boolean} props.required - Show required indicator
 */
const Input = forwardRef(({
  label,
  error,
  hint,
  prefix,
  suffix,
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
      
      {/* Input Container */}
      <div className="relative">
        {/* Prefix */}
        {prefix && (
          <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 dark:text-gray-400 flex items-center">
            {prefix}
          </div>
        )}
        
        {/* Input */}
        <input
          ref={ref}
          className={cn(
            'w-full px-4 py-2.5 rounded-ios-lg',
            'bg-ios-gray-2 dark:bg-ios-fill-1-dark',
            'border border-ios-gray-3 dark:border-gray-600',
            'text-gray-900 dark:text-white',
            'placeholder:text-gray-500 dark:placeholder:text-gray-400',
            'focus:outline-none focus:ring-2 focus:ring-ios-blue/30 dark:focus:ring-ios-blue-dark/30 focus:border-ios-blue dark:focus:border-ios-blue-dark',
            'transition-all duration-200',
            'disabled:opacity-50 disabled:cursor-not-allowed',
            prefix && 'pl-10',
            suffix && 'pr-10',
            error && 'border-ios-red dark:border-ios-red-dark focus:ring-ios-red/30 focus:border-ios-red',
            className
          )}
          {...props}
        />
        
        {/* Suffix */}
        {suffix && (
          <div className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 dark:text-gray-400 flex items-center">
            {suffix}
          </div>
        )}
        
        {/* Error Icon */}
        {error && !suffix && (
          <div className="absolute right-3 top-1/2 -translate-y-1/2 text-ios-red">
            <AlertCircle className="w-5 h-5" />
          </div>
        )}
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

Input.displayName = 'Input'
export default Input
