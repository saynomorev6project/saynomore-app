/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class', // Enable class-based dark mode
  theme: {
    extend: {
      // iOS 26 Color System
      colors: {
        // Light mode colors
        ios: {
          // System grays
          'gray-1': '#F2F2F7',
          'gray-2': '#E5E5EA',
          'gray-3': '#D1D1D6',
          'gray-4': '#C7C7CC',
          'gray-5': '#AEAEB2',
          'gray-6': '#8E8E93',
          
          // System colors (light)
          'blue': '#007AFF',
          'green': '#34C759',
          'indigo': '#5856D6',
          'orange': '#FF9500',
          'pink': '#FF2D55',
          'purple': '#AF52DE',
          'red': '#FF3B30',
          'teal': '#5AC8FA',
          'yellow': '#FFCC00',
          
          // Dark mode system colors
          'blue-dark': '#0A84FF',
          'green-dark': '#32D74B',
          'indigo-dark': '#5E5CE6',
          'orange-dark': '#FF9F0A',
          'pink-dark': '#FF375F',
          'purple-dark': '#BF5AF2',
          'red-dark': '#FF453A',
          'teal-dark': '#64D2FF',
          'yellow-dark': '#FFD60A',
          
          // Fill colors (overlays)
          'fill-1': 'rgba(120, 120, 128, 0.2)',
          'fill-2': 'rgba(120, 120, 128, 0.16)',
          'fill-3': 'rgba(118, 118, 128, 0.12)',
          'fill-4': 'rgba(116, 116, 128, 0.08)',
          
          // Dark fill colors
          'fill-1-dark': 'rgba(120, 120, 128, 0.36)',
          'fill-2-dark': 'rgba(120, 120, 128, 0.32)',
          'fill-3-dark': 'rgba(118, 118, 128, 0.24)',
          'fill-4-dark': 'rgba(116, 116, 128, 0.18)',
        },
        
        // Business-specific colors (from stockflow-maldives.html)
        brand: {
          accent: '#1a472a',
          'accent-2': '#2d7a47',
          'accent-soft': '#e8f2eb',
          amber: '#b45309',
          'amber-soft': '#fef3c7',
        }
      },
      
      // iOS Typography (San Francisco font stack)
      fontFamily: {
        'system': [
          '-apple-system',
          'BlinkMacSystemFont',
          'SF Pro Display',
          'SF Pro Text',
          'system-ui',
          'Helvetica Neue',
          'Arial',
          'sans-serif'
        ],
        'mono': [
          'SF Mono',
          'Monaco',
          'Consolas',
          'Courier New',
          'monospace'
        ]
      },
      
      // iOS Spacing (8pt grid system)
      spacing: {
        '4.5': '1.125rem', // 18px
        '13': '3.25rem',   // 52px
        '15': '3.75rem',   // 60px
        '17': '4.25rem',   // 68px
        '18': '4.5rem',    // 72px
      },
      
      // iOS Border Radius
      borderRadius: {
        'ios': '10px',
        'ios-lg': '12px',
        'ios-xl': '16px',
        'ios-2xl': '20px',
        'ios-full': '9999px',
      },
      
      // iOS Shadows
      boxShadow: {
        'ios-sm': '0 1px 2px rgba(0, 0, 0, 0.04), 0 1px 4px rgba(0, 0, 0, 0.04)',
        'ios': '0 2px 8px rgba(0, 0, 0, 0.08), 0 4px 16px rgba(0, 0, 0, 0.04)',
        'ios-lg': '0 4px 16px rgba(0, 0, 0, 0.12), 0 8px 32px rgba(0, 0, 0, 0.08)',
        'ios-xl': '0 8px 32px rgba(0, 0, 0, 0.16), 0 16px 64px rgba(0, 0, 0, 0.12)',
      },
      
      // iOS Animations
      animation: {
        'fade-in': 'fadeIn 0.2s ease-out',
        'slide-up': 'slideUp 0.3s cubic-bezier(0.32, 0.72, 0, 1)',
        'slide-down': 'slideDown 0.3s cubic-bezier(0.32, 0.72, 0, 1)',
        'scale-in': 'scaleIn 0.2s cubic-bezier(0.34, 1.56, 0.64, 1)',
        'bounce-gentle': 'bounceGentle 0.4s ease-out',
      },
      
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { transform: 'translateY(10px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        slideDown: {
          '0%': { transform: 'translateY(-10px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        scaleIn: {
          '0%': { transform: 'scale(0.95)', opacity: '0' },
          '100%': { transform: 'scale(1)', opacity: '1' },
        },
        bounceGentle: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-4px)' },
        },
      },
      
      // Backdrop blur (iOS frosted glass effect)
      backdropBlur: {
        'ios': '20px',
        'ios-lg': '40px',
      },
    },
  },
  plugins: [],
}
