import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'

export default function LoginPage() {
  const navigate = useNavigate()
  
  // Credenciales de prueba PREDEFINIDAS
  const [email, setEmail] = useState('test@brandcollab.com')
  const [password, setPassword] = useState('test123456')
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')

  useEffect(() => {
    // Verificar si ya está logueado
    const checkSession = async () => {
      const { data: { session } } = await supabase.auth.getSession()
      if (session) {
        console.log('✅ Already logged in:', session.user.email)
        navigate('/dashboard')
      }
    }
    checkSession()
  }, [navigate])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setMessage('🔄 Attempting login...')

    try {
      // PRIMERO intentar login
      const { data: loginData, error: loginError } = await supabase.auth.signInWithPassword({
        email,
        password
      })

      if (loginError) {
        setMessage(`❌ Login error: ${loginError.message}`)
        
        // SI el usuario no existe, CREARLO
        if (loginError.message.includes('Invalid login credentials')) {
          setMessage('👤 User not found. Creating account...')
          
          const { data: signUpData, error: signUpError } = await supabase.auth.signUp({
            email,
            password,
            options: {
              // Desactivar confirmación de email si está habilitada
              emailRedirectTo: `${window.location.origin}/dashboard`
            }
          })

          if (signUpError) {
            setMessage(`❌ Sign up error: ${signUpError.message}`)
          } else {
            setMessage(`✅ Account created for ${email}! Try logging in again.`)
          }
        }
      } else {
        setMessage(`✅ Login successful! Welcome ${loginData.user.email}`)
        // Redirección automática por useEffect
      }
    } catch (err) {
      setMessage(`💥 Unexpected error: ${err.message}`)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-linear-to-br from-blue-50 to-purple-100 flex items-center justify-center p-4">
      <div className="max-w-md w-full">
        {/* Login Card */}
        <div className="bg-white rounded-2xl shadow-xl p-8">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-gray-800">BrandCollab Manager</h1>
            <p className="text-gray-600 mt-2">Login with Email/Password</p>
          </div>

          {/* Message Display */}
          {message && (
            <div className={`mb-6 p-4 rounded-lg ${message.includes('✅') ? 'bg-green-50 text-green-700 border border-green-200' : 
              message.includes('❌') ? 'bg-red-50 text-red-700 border border-red-200' : 
              'bg-blue-50 text-blue-700 border border-blue-200'}`}>
              <div className="font-medium">{message}</div>
            </div>
          )}

          {/* Login Form */}
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Email Address
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
                placeholder="your@email.com"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Password
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
                placeholder="••••••••"
                required
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-linear-to-r from-blue-600 to-purple-600 text-white font-medium py-3 px-4 rounded-lg hover:opacity-90 disabled:opacity-50 transition flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                  Processing...
                </>
              ) : (
                'Login / Create Account'
              )}
            </button>
          </form>

          <div className="mt-8 pt-6 border-t text-center">
            <p className="text-sm text-gray-500">
              Using Supabase Email Auth • No Google OAuth needed
            </p>
            <p className="text-xs text-gray-400 mt-1">
              Test credentials pre-filled. Change as needed.
            </p>
          </div>
        </div>

        {/* Info Box */}
        <div className="mt-6 bg-blue-50 border border-blue-200 rounded-xl p-4">
          <h3 className="font-medium text-blue-800 mb-2">ℹ️ Configuration Check:</h3>
          <ul className="text-sm text-blue-700 space-y-1">
            <li>✅ Email Auth: Enabled in Supabase</li>
            <li>✅ Allow signups: Should be enabled</li>
            <li>❓ Confirm email: Should be disabled for testing</li>
            <li>✅ RLS: Should be configured on tables</li>
          </ul>
        </div>
      </div>
    </div>
  )
}