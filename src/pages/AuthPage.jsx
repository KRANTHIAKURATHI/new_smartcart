import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ShoppingCart, Mail, Lock, Eye, EyeOff, AlertCircle, CheckCircle } from 'lucide-react'
import { useAuthStore } from '../store/authStore'

export default function AuthPage() {
  const navigate = useNavigate()
  const { signIn, signUp } = useAuthStore()
  const [mode, setMode] = useState('signin')
  const [showPw, setShowPw] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [form, setForm] = useState({ email: '', password: '', confirm: '', role: 'USER' })

  const update = (k, v) => { setForm(f => ({ ...f, [k]: v })); setError(''); setSuccess('') }

  const handleSubmit = async e => {
    e.preventDefault()
    setError(''); setSuccess('')

    if (mode === 'signup') {
      if (form.password !== form.confirm) return setError('Passwords do not match')
      if (form.password.length < 6) return setError('Password must be at least 6 characters')
    }

    setLoading(true)
    try {
      if (mode === 'signin') {
        const { error: err } = await signIn(form.email, form.password)
        if (err) throw new Error(err)
        navigate('/')
      } else {
        const { data, error: err } = await signUp(form.email, form.password, form.role)
        if (err) throw new Error(err)

        // Supabase may require email confirmation — handle gracefully
        if (data?.user && !data.session) {
          setSuccess('Account created! Check your email to confirm, then sign in.')
          setForm({ email: form.email, password: '', confirm: '', role: 'USER' })
          setMode('signin')
        } else {
          navigate('/')
        }
      }
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="w-full max-w-sm">

        {/* Logo */}
        <div className="flex flex-col items-center gap-2 mb-7">
          <div className="w-12 h-12 rounded-xl bg-primary-500 flex items-center justify-center"
            style={{ boxShadow: '0 4px 14px rgba(236,72,153,0.35)' }}>
            <ShoppingCart size={22} className="text-white" />
          </div>
          <h1 className="font-display font-bold text-gray-800 text-xl">SmartCart</h1>
          <p className="text-gray-400 text-sm">
            {mode === 'signin' ? 'Sign in to continue' : 'Create your account'}
          </p>
        </div>

        <div className="card p-6">
          {/* Mode toggle */}
          <div className="flex bg-gray-100 rounded-lg p-0.5 mb-5">
            {['signin', 'signup'].map(m => (
              <button key={m} onClick={() => { setMode(m); setError(''); setSuccess('') }}
                className={`flex-1 py-1.5 rounded-md text-sm font-semibold transition-all ${
                  mode === m ? 'bg-white text-gray-800 shadow-sm' : 'text-gray-500 hover:text-gray-700'
                }`}>
                {m === 'signin' ? 'Sign In' : 'Sign Up'}
              </button>
            ))}
          </div>

          {/* Success message */}
          {success && (
            <div className="flex items-center gap-2 px-3 py-2.5 bg-green-50 border border-green-200 rounded-lg text-green-700 text-sm mb-4">
              <CheckCircle size={13} className="shrink-0" />{success}
            </div>
          )}

          <form onSubmit={handleSubmit} className="flex flex-col gap-3.5">
            {/* Email */}
            <div>
              <label className="text-xs font-semibold text-gray-600 block mb-1.5">Email</label>
              <div className="relative">
                <Mail size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input type="email" value={form.email} onChange={e => update('email', e.target.value)}
                  placeholder="you@example.com" required className="input-field pl-9" />
              </div>
            </div>

            {/* Password */}
            <div>
              <label className="text-xs font-semibold text-gray-600 block mb-1.5">Password</label>
              <div className="relative">
                <Lock size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input type={showPw ? 'text' : 'password'} value={form.password}
                  onChange={e => update('password', e.target.value)}
                  placeholder="••••••••" required className="input-field pl-9 pr-9" />
                <button type="button" onClick={() => setShowPw(!showPw)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                  {showPw ? <EyeOff size={13} /> : <Eye size={13} />}
                </button>
              </div>
            </div>

            {/* Sign-up only fields */}
            {mode === 'signup' && (
              <>
                <div>
                  <label className="text-xs font-semibold text-gray-600 block mb-1.5">Confirm Password</label>
                  <div className="relative">
                    <Lock size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                    <input type={showPw ? 'text' : 'password'} value={form.confirm}
                      onChange={e => update('confirm', e.target.value)}
                      placeholder="••••••••" required className="input-field pl-9" />
                  </div>
                </div>
                <div>
                  <label className="text-xs font-semibold text-gray-600 block mb-1.5">Account Type</label>
                  <select value={form.role} onChange={e => update('role', e.target.value)} className="input-field">
                    <option value="USER">Customer</option>
                    <option value="STAFF">Staff</option>
                    <option value="ADMIN">Admin</option>
                  </select>
                  <p className="text-[10px] text-gray-400 mt-1">
                    Select Admin or Staff to unlock management dashboards
                  </p>
                </div>
              </>
            )}

            {/* Error */}
            {error && (
              <div className="flex items-center gap-2 px-3 py-2.5 bg-red-50 border border-red-200 rounded-lg text-red-600 text-sm">
                <AlertCircle size={13} className="shrink-0" />{error}
              </div>
            )}

            <button type="submit" disabled={loading} className="btn-primary justify-center py-2.5 mt-1">
              {loading
                ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                : mode === 'signin' ? 'Sign In' : 'Create Account'
              }
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}
