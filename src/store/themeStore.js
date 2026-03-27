import { create } from 'zustand'
import { persist } from 'zustand/middleware'

/**
 * Theme Store
 * Manages app theme (light, dark, system auto)
 * Follows iOS 26 design patterns
 */
const useThemeStore = create(
  persist(
    (set, get) => ({
      // State
      theme: 'system', // 'light' | 'dark' | 'system'
      resolvedTheme: 'light', // Actual theme being used
      
      // Actions
      
      /**
       * Initialize theme system
       * Sets up system preference listener
       */
      initialize: () => {
        const { theme } = get()
        get().applyTheme(theme)
        
        // Listen for system theme changes
        if (window.matchMedia) {
          const darkModeQuery = window.matchMedia('(prefers-color-scheme: dark)')
          
          darkModeQuery.addEventListener('change', (e) => {
            const { theme } = get()
            if (theme === 'system') {
              get().applyTheme('system')
            }
          })
        }
      },
      
      /**
       * Set theme preference
       * @param {'light' | 'dark' | 'system'} newTheme
       */
      setTheme: (newTheme) => {
        set({ theme: newTheme })
        get().applyTheme(newTheme)
      },
      
      /**
       * Apply theme to DOM
       * @param {'light' | 'dark' | 'system'} theme
       */
      applyTheme: (theme) => {
        const root = document.documentElement
        
        let resolvedTheme = theme
        
        // Resolve system preference
        if (theme === 'system') {
          const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches
          resolvedTheme = prefersDark ? 'dark' : 'light'
        }
        
        // Apply to DOM
        if (resolvedTheme === 'dark') {
          root.classList.add('dark')
        } else {
          root.classList.remove('dark')
        }
        
        // Update meta theme-color for iOS/Android
        const metaThemeColor = document.querySelector('meta[name="theme-color"]')
        if (metaThemeColor) {
          metaThemeColor.setAttribute(
            'content',
            resolvedTheme === 'dark' ? '#000000' : '#1a472a'
          )
        }
        
        set({ resolvedTheme })
      },
      
      /**
       * Toggle between light and dark
       * (skips system mode)
       */
      toggle: () => {
        const { resolvedTheme } = get()
        const newTheme = resolvedTheme === 'dark' ? 'light' : 'dark'
        set({ theme: newTheme })
        get().applyTheme(newTheme)
      },
      
      /**
       * Check if current theme is dark
       */
      isDark: () => {
        return get().resolvedTheme === 'dark'
      },
      
      /**
       * Get theme icon for UI
       */
      getThemeIcon: () => {
        const { theme } = get()
        switch (theme) {
          case 'light':
            return 'Sun'
          case 'dark':
            return 'Moon'
          case 'system':
            return 'Monitor'
          default:
            return 'Monitor'
        }
      },
      
      /**
       * Get theme label for UI
       */
      getThemeLabel: () => {
        const { theme } = get()
        switch (theme) {
          case 'light':
            return 'Light'
          case 'dark':
            return 'Dark'
          case 'system':
            return 'System Auto'
          default:
            return 'System Auto'
        }
      },
    }),
    {
      name: 'theme-storage',
      partialize: (state) => ({
        theme: state.theme,
      }),
    }
  )
)

export default useThemeStore
