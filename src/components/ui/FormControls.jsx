import { forwardRef } from 'react'
import { AlertCircle } from 'lucide-react'
import { cn } from '../../lib/utils'

/**
 * Textarea Component
 */
export const Textarea = forwardRef(({
  label,
  error,
  hint,
  required = false,
  rows = 4,
  className,
  ...props
}, ref) => {
  return (
    <div className="w-full">
      {label && (
        <label className="block text-sm font-semibold mb-2 text-gray-700 dark:text-gray-300">
          {label}
          {required && <span className="text-ios-red ml-1">*</span>}
        </label>
      )}
      
      <textarea
        ref={ref}
        rows={rows}
        className={cn(
          'w-full px-4 py-2.5 rounded-ios-lg resize-none',
          'bg-ios-gray-2 dark:bg-ios-fill-1-dark',
          'border border-ios-gray-3 dark:border-gray-600',
          'text-gray-900 dark:text-white',
          'placeholder:text-gray-500 dark:placeholder:text-gray-400',
          'focus:outline-none focus:ring-2 focus:ring-ios-blue/30 focus:border-ios-blue',
          'transition-all duration-200',
          error && 'border-ios-red focus:ring-ios-red/30 focus:border-ios-red',
          className
        )}
        {...props}
      />
      
      {error && (
        <p className="mt-1.5 text-sm text-ios-red flex items-center gap-1">
          <AlertCircle className="w-4 h-4" />
          {error}
        </p>
      )}
      
      {hint && !error && (
        <p className="mt-1.5 text-sm text-gray-500 dark:text-gray-400">{hint}</p>
      )}
    </div>
  )
})

Textarea.displayName = 'Textarea'

/**
 * Checkbox Component
 */
export const Checkbox = forwardRef(({
  label,
  description,
  error,
  className,
  ...props
}, ref) => {
  return (
    <div className="w-full">
      <label className="flex items-start gap-3 cursor-pointer group">
        <input
          ref={ref}
          type="checkbox"
          className={cn(
            'mt-0.5 w-5 h-5 rounded-ios border-2 border-gray-300 dark:border-gray-600',
            'text-ios-blue dark:text-ios-blue-dark',
            'focus:ring-2 focus:ring-ios-blue/30 focus:ring-offset-0',
            'transition-all duration-200',
            'disabled:opacity-50 disabled:cursor-not-allowed',
            error && 'border-ios-red',
            className
          )}
          {...props}
        />
        
        {(label || description) && (
          <div className="flex-1">
            {label && (
              <span className="text-sm font-medium text-gray-700 dark:text-gray-300 group-hover:text-gray-900 dark:group-hover:text-white">
                {label}
              </span>
            )}
            {description && (
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">
                {description}
              </p>
            )}
          </div>
        )}
      </label>
      
      {error && (
        <p className="mt-1.5 text-sm text-ios-red flex items-center gap-1 ml-8">
          <AlertCircle className="w-4 h-4" />
          {error}
        </p>
      )}
    </div>
  )
})

Checkbox.displayName = 'Checkbox'

/**
 * Radio Component
 */
export const Radio = forwardRef(({
  label,
  description,
  className,
  ...props
}, ref) => {
  return (
    <label className="flex items-start gap-3 cursor-pointer group">
      <input
        ref={ref}
        type="radio"
        className={cn(
          'mt-0.5 w-5 h-5 border-2 border-gray-300 dark:border-gray-600',
          'text-ios-blue dark:text-ios-blue-dark',
          'focus:ring-2 focus:ring-ios-blue/30 focus:ring-offset-0',
          'transition-all duration-200',
          'disabled:opacity-50 disabled:cursor-not-allowed',
          className
        )}
        {...props}
      />
      
      {(label || description) && (
        <div className="flex-1">
          {label && (
            <span className="text-sm font-medium text-gray-700 dark:text-gray-300 group-hover:text-gray-900 dark:group-hover:text-white">
              {label}
            </span>
          )}
          {description && (
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">
              {description}
            </p>
          )}
        </div>
      )}
    </label>
  )
})

Radio.displayName = 'Radio'

/**
 * Switch Component (iOS Style)
 */
export const Switch = forwardRef(({
  label,
  description,
  checked,
  onChange,
  disabled = false,
  className,
  ...props
}, ref) => {
  return (
    <div className="flex items-start justify-between gap-4">
      {(label || description) && (
        <div className="flex-1">
          {label && (
            <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
              {label}
            </span>
          )}
          {description && (
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">
              {description}
            </p>
          )}
        </div>
      )}
      
      <button
        ref={ref}
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => !disabled && onChange?.(!checked)}
        disabled={disabled}
        className={cn(
          'relative inline-flex h-6 w-11 flex-shrink-0 rounded-full transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-ios-blue/30 focus:ring-offset-2',
          checked ? 'bg-ios-green dark:bg-ios-green-dark' : 'bg-gray-300 dark:bg-gray-600',
          disabled && 'opacity-50 cursor-not-allowed',
          !disabled && 'cursor-pointer',
          className
        )}
        {...props}
      >
        <span
          className={cn(
            'pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-lg ring-0 transition duration-200 ease-in-out',
            checked ? 'translate-x-5' : 'translate-x-0.5',
            'mt-0.5'
          )}
        />
      </button>
    </div>
  )
})

Switch.displayName = 'Switch'
