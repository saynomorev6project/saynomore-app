import { forwardRef } from 'react'
import { Loader2 } from 'lucide-react'
import { cn } from '../../lib/utils'

/**
 * Button Component (iOS 26 Style)
 * 
 * @param {Object} props
 * @param {'primary'|'secondary'|'danger'|'ghost'|'outline'} props.variant
 * @param {'sm'|'md'|'lg'} props.size
 * @param {boolean} props.loading
 * @param {boolean} props.disabled
 * @param {boolean} props.fullWidth
 * @param {React.ReactNode} props.leftIcon
 * @param {React.ReactNode} props.rightIcon
 */
const Button = forwardRef(({
  children,
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  fullWidth = false,
  leftIcon,
  rightIcon,
  className,
  type = 'button',
  ...props
}, ref) => {
  const baseStyles = 'inline-flex items-center justify-center gap-2 font-semibold transition-all duration-200 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed disabled:active:scale-100'
  
  const variants = {
    primary: 'bg-ios-blue dark:bg-ios-blue-dark text-white hover:opacity-90 active:opacity-80 shadow-sm',
    secondary: 'bg-ios-gray-2 dark:bg-ios-fill-1-dark text-ios-text dark:text-white hover:bg-ios-gray-3 dark:hover:bg-ios-fill-2-dark',
    danger: 'bg-ios-red dark:bg-ios-red-dark text-white hover:opacity-90 active:opacity-80 shadow-sm',
    ghost: 'bg-transparent hover:bg-ios-gray-2 dark:hover:bg-ios-fill-1-dark text-ios-text dark:text-white',
    outline: 'border-2 border-ios-gray-3 dark:border-gray-600 hover:bg-ios-gray-1 dark:hover:bg-ios-fill-1-dark text-ios-text dark:text-white',
  }
  
  const sizes = {
    sm: 'px-3 py-1.5 text-xs rounded-ios min-h-[32px]',
    md: 'px-4 py-2.5 text-sm rounded-ios-lg min-h-[44px]', // iOS touch target
    lg: 'px-6 py-3.5 text-base rounded-ios-lg min-h-[52px]',
  }
  
  const widthClass = fullWidth ? 'w-full' : ''
  
  return (
    <button
      ref={ref}
      type={type}
      disabled={disabled || loading}
      className={cn(
        baseStyles,
        variants[variant],
        sizes[size],
        widthClass,
        className
      )}
      {...props}
    >
      {loading && <Loader2 className="w-4 h-4 animate-spin" />}
      {!loading && leftIcon && <span className="flex-shrink-0">{leftIcon}</span>}
      {children}
      {!loading && rightIcon && <span className="flex-shrink-0">{rightIcon}</span>}
    </button>
  )
})

Button.displayName = 'Button'
export default Button
