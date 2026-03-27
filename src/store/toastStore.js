import { create } from 'zustand'

/**
 * Toast Store
 * Manages toast notifications (success, error, warning, info)
 * iOS-style notifications with auto-dismiss
 */
const useToastStore = create((set, get) => ({
  // State
  toasts: [],
  
  // Actions
  
  /**
   * Add a toast notification
   * @param {Object} toast - Toast configuration
   * @param {string} toast.message - Message to display
   * @param {'success' | 'error' | 'warning' | 'info'} toast.type - Toast type
   * @param {number} toast.duration - Duration in ms (default: 4000)
   * @param {string} toast.action - Optional action button text
   * @param {Function} toast.onAction - Optional action callback
   */
  addToast: (toast) => {
    const id = Date.now() + Math.random()
    const duration = toast.duration || 4000
    
    const newToast = {
      id,
      message: toast.message,
      type: toast.type || 'info',
      duration,
      action: toast.action,
      onAction: toast.onAction,
      createdAt: Date.now(),
    }
    
    set((state) => ({
      toasts: [...state.toasts, newToast],
    }))
    
    // Auto-dismiss after duration
    if (duration > 0) {
      setTimeout(() => {
        get().removeToast(id)
      }, duration)
    }
    
    return id
  },
  
  /**
   * Remove a toast by ID
   */
  removeToast: (id) => {
    set((state) => ({
      toasts: state.toasts.filter((toast) => toast.id !== id),
    }))
  },
  
  /**
   * Clear all toasts
   */
  clearAll: () => {
    set({ toasts: [] })
  },
  
  // Convenience methods
  
  /**
   * Show success toast
   */
  success: (message, options = {}) => {
    return get().addToast({
      message,
      type: 'success',
      ...options,
    })
  },
  
  /**
   * Show error toast
   */
  error: (message, options = {}) => {
    return get().addToast({
      message,
      type: 'error',
      duration: options.duration || 6000, // Errors stay longer
      ...options,
    })
  },
  
  /**
   * Show warning toast
   */
  warning: (message, options = {}) => {
    return get().addToast({
      message,
      type: 'warning',
      ...options,
    })
  },
  
  /**
   * Show info toast
   */
  info: (message, options = {}) => {
    return get().addToast({
      message,
      type: 'info',
      ...options,
    })
  },
  
  /**
   * Show loading toast
   * Returns ID to update/dismiss later
   */
  loading: (message) => {
    return get().addToast({
      message,
      type: 'info',
      duration: 0, // Don't auto-dismiss
    })
  },
  
  /**
   * Update a toast (useful for loading states)
   */
  update: (id, updates) => {
    set((state) => ({
      toasts: state.toasts.map((toast) =>
        toast.id === id ? { ...toast, ...updates } : toast
      ),
    }))
    
    // If duration changed, reset timer
    if (updates.duration) {
      setTimeout(() => {
        get().removeToast(id)
      }, updates.duration)
    }
  },
  
  /**
   * Promise wrapper for async operations
   * Shows loading → success/error
   */
  promise: async (promise, messages) => {
    const loadingId = get().loading(messages.loading || 'Loading...')
    
    try {
      const result = await promise
      get().removeToast(loadingId)
      get().success(messages.success || 'Success!')
      return result
    } catch (error) {
      get().removeToast(loadingId)
      get().error(messages.error || error.message || 'An error occurred')
      throw error
    }
  },
}))

export default useToastStore
