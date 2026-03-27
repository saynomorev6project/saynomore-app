import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { supabase, auth } from '../lib/supabase'

/**
 * Authentication Store
 * Manages user authentication state, session, and profile
 */
const useAuthStore = create(
  persist(
    (set, get) => ({
      // State
      user: null,
      profile: null,
      session: null,
      isLoading: true,
      isAuthenticated: false,
      
      // Actions
      
      /**
       * Initialize auth state from Supabase session
       */
      initialize: async () => {
        try {
          set({ isLoading: true })
          
          // Get current session
          const { data: { session }, error } = await supabase.auth.getSession()
          
          if (error) throw error
          
          if (session?.user) {
            // Fetch user profile
            const { data: profile, error: profileError } = await supabase
              .from('profiles')
              .select('*')
              .eq('id', session.user.id)
              .single()
            
            if (profileError) throw profileError
            
            set({
              user: session.user,
              profile,
              session,
              isAuthenticated: true,
              isLoading: false,
            })
          } else {
            set({
              user: null,
              profile: null,
              session: null,
              isAuthenticated: false,
              isLoading: false,
            })
          }
        } catch (error) {
          console.error('Auth initialization error:', error)
          set({
            user: null,
            profile: null,
            session: null,
            isAuthenticated: false,
            isLoading: false,
          })
        }
      },
      
      /**
       * Sign in with email and password
       */
      signIn: async (email, password) => {
        try {
          set({ isLoading: true })
          
          const { data, error } = await auth.signIn(email, password)
          
          if (error) throw error
          
          if (data.user) {
            // Fetch profile
            const { data: profile, error: profileError } = await supabase
              .from('profiles')
              .select('*')
              .eq('id', data.user.id)
              .single()
            
            if (profileError) throw profileError
            
            // Check if user is active
            if (!profile.is_active) {
              await auth.signOut()
              throw new Error('Your account has been deactivated. Please contact admin.')
            }
            
            // Update last login
            await supabase
              .from('profiles')
              .update({
                last_login_at: new Date().toISOString(),
                last_login_ip: null, // Would need backend API to get real IP
              })
              .eq('id', data.user.id)
            
            set({
              user: data.user,
              profile,
              session: data.session,
              isAuthenticated: true,
              isLoading: false,
            })
            
            return { success: true }
          }
        } catch (error) {
          set({ isLoading: false })
          return { success: false, error: error.message }
        }
      },
      
      /**
       * Sign out current user
       */
      signOut: async () => {
        try {
          set({ isLoading: true })
          
          const { error } = await auth.signOut()
          
          if (error) throw error
          
          set({
            user: null,
            profile: null,
            session: null,
            isAuthenticated: false,
            isLoading: false,
          })
          
          return { success: true }
        } catch (error) {
          set({ isLoading: false })
          return { success: false, error: error.message }
        }
      },
      
      /**
       * Update user profile
       */
      updateProfile: async (updates) => {
        try {
          const { profile } = get()
          if (!profile) throw new Error('No profile found')
          
          const { data, error } = await supabase
            .from('profiles')
            .update(updates)
            .eq('id', profile.id)
            .select()
            .single()
          
          if (error) throw error
          
          set({ profile: data })
          
          return { success: true, data }
        } catch (error) {
          return { success: false, error: error.message }
        }
      },
      
      /**
       * Check if user has permission
       */
      hasPermission: (permission) => {
        const { profile } = get()
        if (!profile) return false
        
        const role = profile.role
        
        // Master and admin have all permissions
        if (role === 'master' || role === 'admin') return true
        
        // Check specific permissions
        switch (permission) {
          case 'edit_master_data':
            return profile.can_edit_master_data || role === 'manager'
          case 'approve_shipments':
            return profile.can_approve_shipments || role === 'manager'
          case 'edit_prices':
            return profile.can_edit_prices || role === 'manager'
          case 'delete_sales':
            return profile.can_delete_sales
          case 'view_reports':
            return profile.can_view_reports || role !== 'viewer'
          case 'manage_users':
            return role === 'master' || role === 'admin'
          case 'create_sales':
            return role !== 'viewer'
          default:
            return false
        }
      },
      
      /**
       * Get user role
       */
      getRole: () => {
        const { profile } = get()
        return profile?.role || 'viewer'
      },
      
      /**
       * Check if user is admin or master
       */
      isAdmin: () => {
        const role = get().getRole()
        return role === 'master' || role === 'admin'
      },
    }),
    {
      name: 'auth-storage',
      partialize: (state) => ({
        // Only persist essential data
        user: state.user,
        profile: state.profile,
        session: state.session,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
)

// Set up auth state change listener
supabase.auth.onAuthStateChange(async (event, session) => {
  if (event === 'SIGNED_IN' && session?.user) {
    // Fetch and update profile
    const { data: profile } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', session.user.id)
      .single()
    
    useAuthStore.setState({
      user: session.user,
      profile,
      session,
      isAuthenticated: true,
    })
  } else if (event === 'SIGNED_OUT') {
    useAuthStore.setState({
      user: null,
      profile: null,
      session: null,
      isAuthenticated: false,
    })
  }
})

export default useAuthStore
