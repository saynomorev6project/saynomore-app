import { format, parseISO, formatDistanceToNow } from 'date-fns'

/**
 * ═══════════════════════════════════════════════════════════════════════════════
 * UTILITY FUNCTIONS
 * ═══════════════════════════════════════════════════════════════════════════════
 */

// ── FORMATTING ──────────────────────────────────────────────────────────────────

/**
 * Format currency (MVR)
 * @param {number} amount - Amount to format
 * @param {boolean} includeSymbol - Include MVR symbol
 * @returns {string} Formatted currency
 */
export const formatCurrency = (amount, includeSymbol = true) => {
  if (amount === null || amount === undefined) return includeSymbol ? 'MVR 0.00' : '0.00'
  
  const formatted = new Intl.NumberFormat('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount)
  
  return includeSymbol ? `MVR ${formatted}` : formatted
}

/**
 * Format currency (compact - for large numbers)
 * @param {number} amount
 * @returns {string} e.g., "MVR 1.2K", "MVR 3.4M"
 */
export const formatCurrencyCompact = (amount) => {
  if (amount === null || amount === undefined) return 'MVR 0'
  
  if (amount >= 1000000) {
    return `MVR ${(amount / 1000000).toFixed(1)}M`
  } else if (amount >= 1000) {
    return `MVR ${(amount / 1000).toFixed(1)}K`
  }
  
  return formatCurrency(amount)
}

/**
 * Format percentage
 * @param {number} value - Decimal value (0.35 = 35%)
 * @param {number} decimals - Decimal places
 * @returns {string} Formatted percentage
 */
export const formatPercent = (value, decimals = 1) => {
  if (value === null || value === undefined) return '0%'
  return `${(value * 100).toFixed(decimals)}%`
}

/**
 * Format number with commas
 * @param {number} num
 * @returns {string}
 */
export const formatNumber = (num) => {
  if (num === null || num === undefined) return '0'
  return new Intl.NumberFormat('en-US').format(num)
}

/**
 * Format date
 * @param {string|Date} date
 * @param {string} formatStr - date-fns format string
 * @returns {string}
 */
export const formatDate = (date, formatStr = 'dd/MM/yyyy') => {
  if (!date) return ''
  try {
    const dateObj = typeof date === 'string' ? parseISO(date) : date
    return format(dateObj, formatStr)
  } catch (error) {
    console.error('Date formatting error:', error)
    return ''
  }
}

/**
 * Format date as relative time (e.g., "2 days ago")
 * @param {string|Date} date
 * @returns {string}
 */
export const formatRelativeDate = (date) => {
  if (!date) return ''
  try {
    const dateObj = typeof date === 'string' ? parseISO(date) : date
    return formatDistanceToNow(dateObj, { addSuffix: true })
  } catch (error) {
    return formatDate(date)
  }
}

/**
 * Format phone number (Maldives)
 * @param {string} phone
 * @returns {string}
 */
export const formatPhone = (phone) => {
  if (!phone) return ''
  
  // Remove non-digits
  const cleaned = phone.replace(/\D/g, '')
  
  // Format as XXX-XXXX for 7-digit numbers
  if (cleaned.length === 7) {
    return `${cleaned.slice(0, 3)}-${cleaned.slice(3)}`
  }
  
  // Format as +960 XXX-XXXX for Maldives numbers
  if (cleaned.length === 10 && cleaned.startsWith('960')) {
    return `+960 ${cleaned.slice(3, 6)}-${cleaned.slice(6)}`
  }
  
  return phone
}

// ── CALCULATIONS ────────────────────────────────────────────────────────────────

/**
 * Calculate CBM (Cubic Meters) from dimensions
 * @param {number} length - in cm
 * @param {number} width - in cm
 * @param {number} height - in cm
 * @returns {number} CBM
 */
export const calculateCBM = (length, width, height) => {
  return (length * width * height) / 1000000
}

/**
 * Calculate landed cost per unit
 * @param {Object} costs
 * @param {number} costs.supplierCost
 * @param {number} costs.freight
 * @param {number} costs.clearing
 * @param {number} costs.lastMile
 * @param {number} quantity
 * @returns {number}
 */
export const calculateLandedCost = (costs, quantity) => {
  const totalCost = 
    (costs.supplierCost || 0) +
    (costs.freight || 0) +
    (costs.clearing || 0) +
    (costs.lastMile || 0)
  
  return quantity > 0 ? totalCost / quantity : 0
}

/**
 * Calculate gross margin
 * @param {number} sellingPrice
 * @param {number} cost
 * @returns {number} Margin as decimal (0.35 = 35%)
 */
export const calculateMargin = (sellingPrice, cost) => {
  if (!sellingPrice || sellingPrice === 0) return 0
  return (sellingPrice - cost) / sellingPrice
}

/**
 * Calculate selling price from cost and target margin
 * @param {number} cost
 * @param {number} targetMargin - Decimal (0.35 = 35%)
 * @returns {number}
 */
export const calculateSellingPrice = (cost, targetMargin) => {
  return cost / (1 - targetMargin)
}

/**
 * Calculate freight allocation by CBM
 * @param {number} itemCBM
 * @param {number} totalCBM
 * @param {number} totalFreight
 * @returns {number}
 */
export const allocateFreightByCBM = (itemCBM, totalCBM, totalFreight) => {
  if (!totalCBM || totalCBM === 0) return 0
  return (itemCBM / totalCBM) * totalFreight
}

/**
 * Calculate customs duty on CIF value
 * @param {number} cifValue - CIF (Cost + Insurance + Freight)
 * @param {number} dutyRate - Rate as percentage (15 = 15%)
 * @returns {number}
 */
export const calculateCustomsDuty = (cifValue, dutyRate) => {
  return cifValue * (dutyRate / 100)
}

// ── VALIDATION ──────────────────────────────────────────────────────────────────

/**
 * Validate email format
 * @param {string} email
 * @returns {boolean}
 */
export const isValidEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  return emailRegex.test(email)
}

/**
 * Validate phone number (Maldives)
 * @param {string} phone
 * @returns {boolean}
 */
export const isValidPhone = (phone) => {
  const cleaned = phone.replace(/\D/g, '')
  return cleaned.length === 7 || cleaned.length === 10
}

/**
 * Validate SKU code format
 * @param {string} code
 * @returns {boolean}
 */
export const isValidSKUCode = (code) => {
  // Alphanumeric, hyphens, underscores only
  const skuRegex = /^[A-Z0-9_-]+$/
  return skuRegex.test(code)
}

/**
 * Validate positive number
 * @param {number} value
 * @returns {boolean}
 */
export const isPositiveNumber = (value) => {
  return typeof value === 'number' && value > 0
}

/**
 * Validate non-negative number
 * @param {number} value
 * @returns {boolean}
 */
export const isNonNegativeNumber = (value) => {
  return typeof value === 'number' && value >= 0
}

// ── HELPERS ─────────────────────────────────────────────────────────────────────

/**
 * Debounce function
 * @param {Function} func
 * @param {number} wait - Delay in ms
 * @returns {Function}
 */
export const debounce = (func, wait = 300) => {
  let timeout
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout)
      func(...args)
    }
    clearTimeout(timeout)
    timeout = setTimeout(later, wait)
  }
}

/**
 * Throttle function
 * @param {Function} func
 * @param {number} limit - Time limit in ms
 * @returns {Function}
 */
export const throttle = (func, limit = 300) => {
  let inThrottle
  return function(...args) {
    if (!inThrottle) {
      func.apply(this, args)
      inThrottle = true
      setTimeout(() => (inThrottle = false), limit)
    }
  }
}

/**
 * Deep clone object
 * @param {Object} obj
 * @returns {Object}
 */
export const deepClone = (obj) => {
  return JSON.parse(JSON.stringify(obj))
}

/**
 * Group array by key
 * @param {Array} array
 * @param {string|Function} key
 * @returns {Object}
 */
export const groupBy = (array, key) => {
  return array.reduce((result, item) => {
    const group = typeof key === 'function' ? key(item) : item[key]
    if (!result[group]) {
      result[group] = []
    }
    result[group].push(item)
    return result
  }, {})
}

/**
 * Sort array by key
 * @param {Array} array
 * @param {string} key
 * @param {'asc'|'desc'} order
 * @returns {Array}
 */
export const sortBy = (array, key, order = 'asc') => {
  return [...array].sort((a, b) => {
    const aVal = a[key]
    const bVal = b[key]
    
    if (order === 'asc') {
      return aVal > bVal ? 1 : -1
    } else {
      return aVal < bVal ? 1 : -1
    }
  })
}

/**
 * Filter array by search term (case-insensitive)
 * @param {Array} array
 * @param {string} searchTerm
 * @param {Array<string>} keys - Keys to search in
 * @returns {Array}
 */
export const searchFilter = (array, searchTerm, keys) => {
  if (!searchTerm) return array
  
  const term = searchTerm.toLowerCase()
  
  return array.filter((item) => {
    return keys.some((key) => {
      const value = item[key]
      if (!value) return false
      return String(value).toLowerCase().includes(term)
    })
  })
}

/**
 * Generate unique ID
 * @returns {string}
 */
export const generateId = () => {
  return Date.now().toString(36) + Math.random().toString(36).substr(2)
}

/**
 * Truncate string
 * @param {string} str
 * @param {number} maxLength
 * @returns {string}
 */
export const truncate = (str, maxLength = 50) => {
  if (!str) return ''
  if (str.length <= maxLength) return str
  return str.substring(0, maxLength) + '...'
}

/**
 * Capitalize first letter
 * @param {string} str
 * @returns {string}
 */
export const capitalize = (str) => {
  if (!str) return ''
  return str.charAt(0).toUpperCase() + str.slice(1)
}

/**
 * Convert to title case
 * @param {string} str
 * @returns {string}
 */
export const toTitleCase = (str) => {
  if (!str) return ''
  return str
    .toLowerCase()
    .split(' ')
    .map((word) => capitalize(word))
    .join(' ')
}

/**
 * Sleep/delay function
 * @param {number} ms
 * @returns {Promise}
 */
export const sleep = (ms) => {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

/**
 * Check if object is empty
 * @param {Object} obj
 * @returns {boolean}
 */
export const isEmpty = (obj) => {
  return Object.keys(obj).length === 0
}

/**
 * Clamp number between min and max
 * @param {number} value
 * @param {number} min
 * @param {number} max
 * @returns {number}
 */
export const clamp = (value, min, max) => {
  return Math.min(Math.max(value, min), max)
}

/**
 * Round to decimal places
 * @param {number} value
 * @param {number} decimals
 * @returns {number}
 */
export const round = (value, decimals = 2) => {
  return Math.round(value * Math.pow(10, decimals)) / Math.pow(10, decimals)
}

// ── CLASS NAME UTILITIES ────────────────────────────────────────────────────────

/**
 * Conditionally join class names (like clsx)
 * @param {...(string|Object|Array)} args
 * @returns {string}
 */
export const cn = (...args) => {
  return args
    .flat()
    .filter((x) => typeof x === 'string' || typeof x === 'number')
    .join(' ')
    .trim()
}

// ── LOCAL STORAGE UTILITIES ─────────────────────────────────────────────────────

/**
 * Get item from localStorage with JSON parse
 * @param {string} key
 * @param {*} defaultValue
 * @returns {*}
 */
export const getLocalStorage = (key, defaultValue = null) => {
  try {
    const item = window.localStorage.getItem(key)
    return item ? JSON.parse(item) : defaultValue
  } catch (error) {
    console.error(`Error reading localStorage key "${key}":`, error)
    return defaultValue
  }
}

/**
 * Set item in localStorage with JSON stringify
 * @param {string} key
 * @param {*} value
 */
export const setLocalStorage = (key, value) => {
  try {
    window.localStorage.setItem(key, JSON.stringify(value))
  } catch (error) {
    console.error(`Error setting localStorage key "${key}":`, error)
  }
}

/**
 * Remove item from localStorage
 * @param {string} key
 */
export const removeLocalStorage = (key) => {
  try {
    window.localStorage.removeItem(key)
  } catch (error) {
    console.error(`Error removing localStorage key "${key}":`, error)
  }
}
