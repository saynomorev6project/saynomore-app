import { useState, useEffect, useCallback, useRef } from 'react'
import { BREAKPOINTS } from '../lib/constants'

/**
 * ═══════════════════════════════════════════════════════════════════════════════
 * CUSTOM REACT HOOKS
 * ═══════════════════════════════════════════════════════════════════════════════
 */

// ── PLATFORM DETECTION ──────────────────────────────────────────────────────────

/**
 * Detect user's platform and device type
 * @returns {Object} Platform information
 */
export const usePlatform = () => {
  const [platform, setPlatform] = useState({
    isIOS: false,
    isAndroid: false,
    isMobile: false,
    isTablet: false,
    isDesktop: true,
    isSafari: false,
    isChrome: false,
    isPWA: false,
  })
  
  useEffect(() => {
    const userAgent = navigator.userAgent || navigator.vendor || window.opera
    const standalone = window.matchMedia('(display-mode: standalone)').matches
    
    const isIOS = /iPad|iPhone|iPod/.test(userAgent) && !window.MSStream
    const isAndroid = /android/i.test(userAgent)
    const isMobile = /iPhone|Android/i.test(userAgent) && window.innerWidth < BREAKPOINTS.MD
    const isTablet = /iPad|Android/i.test(userAgent) && window.innerWidth >= BREAKPOINTS.MD && window.innerWidth < BREAKPOINTS.LG
    const isDesktop = !isMobile && !isTablet
    const isSafari = /Safari/.test(userAgent) && !/Chrome/.test(userAgent)
    const isChrome = /Chrome/.test(userAgent)
    const isPWA = standalone || window.navigator.standalone
    
    setPlatform({
      isIOS,
      isAndroid,
      isMobile,
      isTablet,
      isDesktop,
      isSafari,
      isChrome,
      isPWA,
    })
  }, [])
  
  return platform
}

// ── RESPONSIVE DESIGN ───────────────────────────────────────────────────────────

/**
 * Get current window dimensions
 * @returns {Object} Width and height
 */
export const useWindowSize = () => {
  const [windowSize, setWindowSize] = useState({
    width: window.innerWidth,
    height: window.innerHeight,
  })
  
  useEffect(() => {
    const handleResize = () => {
      setWindowSize({
        width: window.innerWidth,
        height: window.innerHeight,
      })
    }
    
    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [])
  
  return windowSize
}

/**
 * Media query hook
 * @param {string} query - Media query string
 * @returns {boolean} Match result
 */
export const useMediaQuery = (query) => {
  const [matches, setMatches] = useState(false)
  
  useEffect(() => {
    const media = window.matchMedia(query)
    
    if (media.matches !== matches) {
      setMatches(media.matches)
    }
    
    const listener = (e) => setMatches(e.matches)
    media.addEventListener('change', listener)
    
    return () => media.removeEventListener('change', listener)
  }, [matches, query])
  
  return matches
}

/**
 * Responsive breakpoint hooks
 */
export const useIsMobile = () => useMediaQuery(`(max-width: ${BREAKPOINTS.MD - 1}px)`)
export const useIsTablet = () => useMediaQuery(`(min-width: ${BREAKPOINTS.MD}px) and (max-width: ${BREAKPOINTS.LG - 1}px)`)
export const useIsDesktop = () => useMediaQuery(`(min-width: ${BREAKPOINTS.LG}px)`)

// ── CLICK OUTSIDE ───────────────────────────────────────────────────────────────

/**
 * Detect clicks outside of element
 * @param {Function} callback - Function to call when clicked outside
 * @returns {Object} Ref to attach to element
 */
export const useClickOutside = (callback) => {
  const ref = useRef(null)
  
  useEffect(() => {
    const handleClick = (event) => {
      if (ref.current && !ref.current.contains(event.target)) {
        callback()
      }
    }
    
    document.addEventListener('mousedown', handleClick)
    document.addEventListener('touchstart', handleClick)
    
    return () => {
      document.removeEventListener('mousedown', handleClick)
      document.removeEventListener('touchstart', handleClick)
    }
  }, [callback])
  
  return ref
}

// ── ESCAPE KEY ──────────────────────────────────────────────────────────────────

/**
 * Handle escape key press
 * @param {Function} callback - Function to call on escape
 */
export const useEscapeKey = (callback) => {
  useEffect(() => {
    const handleEscape = (event) => {
      if (event.key === 'Escape') {
        callback()
      }
    }
    
    document.addEventListener('keydown', handleEscape)
    return () => document.removeEventListener('keydown', handleEscape)
  }, [callback])
}

// ── SCROLL LOCK ─────────────────────────────────────────────────────────────────

/**
 * Lock/unlock body scroll (for modals)
 * @param {boolean} locked - Whether scroll should be locked
 */
export const useScrollLock = (locked) => {
  useEffect(() => {
    if (locked) {
      const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth
      document.body.style.overflow = 'hidden'
      document.body.style.paddingRight = `${scrollbarWidth}px`
    } else {
      document.body.style.overflow = ''
      document.body.style.paddingRight = ''
    }
    
    return () => {
      document.body.style.overflow = ''
      document.body.style.paddingRight = ''
    }
  }, [locked])
}

// ── DEBOUNCE ────────────────────────────────────────────────────────────────────

/**
 * Debounce a value
 * @param {*} value - Value to debounce
 * @param {number} delay - Delay in ms
 * @returns {*} Debounced value
 */
export const useDebounce = (value, delay = 300) => {
  const [debouncedValue, setDebouncedValue] = useState(value)
  
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value)
    }, delay)
    
    return () => {
      clearTimeout(handler)
    }
  }, [value, delay])
  
  return debouncedValue
}

// ── PREVIOUS VALUE ──────────────────────────────────────────────────────────────

/**
 * Get previous value of a prop/state
 * @param {*} value - Current value
 * @returns {*} Previous value
 */
export const usePrevious = (value) => {
  const ref = useRef()
  
  useEffect(() => {
    ref.current = value
  }, [value])
  
  return ref.current
}

// ── TOGGLE ──────────────────────────────────────────────────────────────────────

/**
 * Boolean toggle hook
 * @param {boolean} initialValue - Initial state
 * @returns {Array} [value, toggle, setValue]
 */
export const useToggle = (initialValue = false) => {
  const [value, setValue] = useState(initialValue)
  
  const toggle = useCallback(() => {
    setValue((v) => !v)
  }, [])
  
  return [value, toggle, setValue]
}

// ── LOCAL STORAGE ───────────────────────────────────────────────────────────────

/**
 * Sync state with localStorage
 * @param {string} key - localStorage key
 * @param {*} initialValue - Initial value
 * @returns {Array} [value, setValue]
 */
export const useLocalStorage = (key, initialValue) => {
  const [storedValue, setStoredValue] = useState(() => {
    try {
      const item = window.localStorage.getItem(key)
      return item ? JSON.parse(item) : initialValue
    } catch (error) {
      console.error('Error reading from localStorage:', error)
      return initialValue
    }
  })
  
  const setValue = (value) => {
    try {
      const valueToStore = value instanceof Function ? value(storedValue) : value
      setStoredValue(valueToStore)
      window.localStorage.setItem(key, JSON.stringify(valueToStore))
    } catch (error) {
      console.error('Error writing to localStorage:', error)
    }
  }
  
  return [storedValue, setValue]
}

// ── COPY TO CLIPBOARD ───────────────────────────────────────────────────────────

/**
 * Copy text to clipboard
 * @returns {Array} [copiedText, copy]
 */
export const useCopyToClipboard = () => {
  const [copiedText, setCopiedText] = useState(null)
  
  const copy = async (text) => {
    if (!navigator?.clipboard) {
      console.warn('Clipboard not supported')
      return false
    }
    
    try {
      await navigator.clipboard.writeText(text)
      setCopiedText(text)
      setTimeout(() => setCopiedText(null), 2000)
      return true
    } catch (error) {
      console.error('Failed to copy:', error)
      setCopiedText(null)
      return false
    }
  }
  
  return [copiedText, copy]
}

// ── INTERSECTION OBSERVER ───────────────────────────────────────────────────────

/**
 * Detect if element is in viewport
 * @param {Object} options - IntersectionObserver options
 * @returns {Array} [ref, isIntersecting]
 */
export const useIntersectionObserver = (options = {}) => {
  const [isIntersecting, setIsIntersecting] = useState(false)
  const ref = useRef(null)
  
  useEffect(() => {
    const element = ref.current
    if (!element) return
    
    const observer = new IntersectionObserver(([entry]) => {
      setIsIntersecting(entry.isIntersecting)
    }, options)
    
    observer.observe(element)
    
    return () => {
      observer.disconnect()
    }
  }, [options])
  
  return [ref, isIntersecting]
}

// ── IDLE TIMER ──────────────────────────────────────────────────────────────────

/**
 * Detect user idle state
 * @param {number} timeout - Timeout in ms
 * @returns {boolean} Is idle
 */
export const useIdleTimer = (timeout = 300000) => { // 5 minutes
  const [isIdle, setIsIdle] = useState(false)
  
  useEffect(() => {
    let timer
    
    const resetTimer = () => {
      setIsIdle(false)
      clearTimeout(timer)
      timer = setTimeout(() => setIsIdle(true), timeout)
    }
    
    const events = ['mousedown', 'mousemove', 'keypress', 'scroll', 'touchstart']
    
    events.forEach((event) => {
      window.addEventListener(event, resetTimer)
    })
    
    resetTimer()
    
    return () => {
      events.forEach((event) => {
        window.removeEventListener(event, resetTimer)
      })
      clearTimeout(timer)
    }
  }, [timeout])
  
  return isIdle
}

// ── ONLINE STATUS ───────────────────────────────────────────────────────────────

/**
 * Detect online/offline status
 * @returns {boolean} Is online
 */
export const useOnlineStatus = () => {
  const [isOnline, setIsOnline] = useState(navigator.onLine)
  
  useEffect(() => {
    const handleOnline = () => setIsOnline(true)
    const handleOffline = () => setIsOnline(false)
    
    window.addEventListener('online', handleOnline)
    window.addEventListener('offline', handleOffline)
    
    return () => {
      window.removeEventListener('online', handleOnline)
      window.removeEventListener('offline', handleOffline)
    }
  }, [])
  
  return isOnline
}

// ── MOUNTED STATE ───────────────────────────────────────────────────────────────

/**
 * Track if component is mounted
 * @returns {Object} Ref with current mounted state
 */
export const useIsMounted = () => {
  const isMounted = useRef(true)
  
  useEffect(() => {
    return () => {
      isMounted.current = false
    }
  }, [])
  
  return isMounted
}

// ── ASYNC STATE ─────────────────────────────────────────────────────────────────

/**
 * Handle async operations with loading/error states
 * @param {Function} asyncFunction - Async function to execute
 * @returns {Object} { execute, loading, error, data }
 */
export const useAsync = (asyncFunction) => {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [data, setData] = useState(null)
  
  const execute = useCallback(
    async (...params) => {
      setLoading(true)
      setError(null)
      
      try {
        const result = await asyncFunction(...params)
        setData(result)
        return result
      } catch (err) {
        setError(err)
        throw err
      } finally {
        setLoading(false)
      }
    },
    [asyncFunction]
  )
  
  return { execute, loading, error, data }
}
