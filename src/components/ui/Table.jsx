import { cn } from '../../lib/utils'

/**
 * Table Component (iOS Style)
 */
export function Table({ children, className }) {
  return (
    <div className="w-full overflow-x-auto rounded-ios-xl border border-ios-gray-3 dark:border-gray-700">
      <table className={cn('w-full', className)}>
        {children}
      </table>
    </div>
  )
}

export function TableHeader({ children, className }) {
  return (
    <thead className={cn('bg-ios-gray-1 dark:bg-gray-800', className)}>
      {children}
    </thead>
  )
}

export function TableBody({ children, className }) {
  return (
    <tbody className={cn('bg-white dark:bg-gray-900 divide-y divide-ios-gray-3 dark:divide-gray-700', className)}>
      {children}
    </tbody>
  )
}

export function TableRow({ children, className, onClick }) {
  return (
    <tr
      className={cn(
        'transition-colors',
        onClick && 'cursor-pointer hover:bg-ios-gray-1 dark:hover:bg-gray-800',
        className
      )}
      onClick={onClick}
    >
      {children}
    </tr>
  )
}

export function TableHead({ children, className }) {
  return (
    <th
      className={cn(
        'px-6 py-3 text-left text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wider',
        className
      )}
    >
      {children}
    </th>
  )
}

export function TableCell({ children, className }) {
  return (
    <td
      className={cn(
        'px-6 py-4 text-sm text-gray-900 dark:text-gray-100',
        className
      )}
    >
      {children}
    </td>
  )
}
