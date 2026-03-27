import { useState } from 'react'
import { Navigate } from 'react-router-dom'
import { Ship, Mail, Lock } from 'lucide-react'
import useAuthStore from '../../store/authStore'
import useToastStore from '../../store/toastStore'
import Button from '../../components/ui/Button'
import Input from '../../components/ui/Input'
import { Checkbox } from '../../components/ui/FormControls'

/**
 * Login Page
 */
export default function Login() {
  const { signIn, isAuthenticated, isLoading } = useAuthStore()
  const { error: showError } = useToastStore()
  
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [rememberMe, setRememberMe] = useState(false)
  const [loading, setLoading] = useState(false)
  const [errors, setErrors] = useState({})
  
  // Redirect if already authenticated
  if (isAuthenticated && !isLoading) {
    return <Navigate to="/" replace />
  }
  
  const handleSubmit = async (e) => {
    e.preventDefault()
    
    // Validation
    const newErrors = {}
    if (!email) newErrors.email = 'Email is required'
    if (!password) newErrors.password = 'Password is required'
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors)
      return
    }
    
    setLoading(true)
    setErrors({})
    
    try {
      const result = await signIn(email, password)
      
      if (!result.success) {
        showError(result.error || 'Login failed. Please check your credentials.')
      }
    } catch (error) {
      showError(error.message || 'An error occurred during login')
    } finally {
      setLoading(false)
    }
  }
  
  return (
    <div className="min-h-screen bg-gradient-to-br from-[#1a472a] via-[#2d7a47] to-[#1a472a] flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Logo & Title */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-ios-2xl bg-white/10 backdrop-blur-sm mb-4">
            <Ship className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-white mb-2">
            SAYNOMORE
          </h1>
          <p className="text-white/70">
            Import Management System
          </p>
        </div>
        
        {/* Login Card */}
        <div className="bg-white dark:bg-gray-900 rounded-ios-2xl shadow-ios-2xl p-8">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">
            Sign In
          </h2>
          
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Email */}
            <Input
              label="Email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              error={errors.email}
              prefix={<Mail className="w-5 h-5" />}
              placeholder="you@example.com"
              required
              autoComplete="email"
              disabled={loading}
            />
            
            {/* Password */}
            <Input
              label="Password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              error={errors.password}
              prefix={<Lock className="w-5 h-5" />}
              placeholder="••••••••"
              required
              autoComplete="current-password"
              disabled={loading}
            />
            
            {/* Remember Me & Forgot Password */}
            <div className="flex items-center justify-between">
              <Checkbox
                label="Remember me"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                disabled={loading}
              />
              
              <button
                type="button"
                className="text-sm font-medium text-ios-blue hover:text-ios-blue-dark"
              >
                Forgot password?
              </button>
            </div>
            
            {/* Submit Button */}
            <Button
              type="submit"
              variant="primary"
              fullWidth
              loading={loading}
              className="mt-6"
            >
              Sign In
            </Button>
          </form>
          
          {/* Footer */}
          <div className="mt-6 pt-6 border-t border-ios-gray-3 dark:border-gray-700">
            <p className="text-center text-sm text-gray-500 dark:text-gray-400">
              © 2026 SAYNOMORE. All rights reserved.
            </p>
          </div>
        </div>
        
        {/* Demo Credentials */}
        <div className="mt-4 p-4 bg-white/10 backdrop-blur-sm rounded-ios-xl text-white text-sm">
          <p className="font-semibold mb-2">Demo Credentials:</p>
          <p>Email: demo@saynomore.mv</p>
          <p>Password: demo123456</p>
        </div>
      </div>
    </div>
  )
}
