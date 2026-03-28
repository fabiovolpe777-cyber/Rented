import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { ArrowLeft, Mail, Lock, User, Loader2, Eye, EyeOff } from 'lucide-react'
import { signIn, signUp } from '../lib/supabase'

const Auth = () => {
  const navigate = useNavigate()
  const [mode, setMode] = useState('login') // 'login' or 'register'
  const [loading, setLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    fullName: ''
  })

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
    setError('')
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      if (mode === 'login') {
        const { data, error } = await signIn(formData.email, formData.password)
        
        if (error) {
          if (error.message.includes('Invalid login')) {
            setError('Email o password non corretti')
          } else {
            setError(error.message)
          }
        } else if (data?.user) {
          navigate('/')
        }
      } else {
        if (formData.password.length < 6) {
          setError('La password deve avere almeno 6 caratteri')
          setLoading(false)
          return
        }

        const { data, error } = await signUp(
          formData.email, 
          formData.password, 
          formData.fullName
        )
        
        if (error) {
          if (error.message.includes('already registered')) {
            setError('Questa email è già registrata')
          } else {
            setError(error.message)
          }
        } else if (data?.user) {
          // Se Supabase richiede conferma email
          if (data.user.identities?.length === 0) {
            setError('Controlla la tua email per confermare la registrazione')
          } else {
            navigate('/')
          }
        }
      }
    } catch (err) {
      setError('Si è verificato un errore. Riprova.')
    }

    setLoading(false)
  }

  const switchMode = () => {
    setMode(mode === 'login' ? 'register' : 'login')
    setError('')
    setFormData({ email: '', password: '', fullName: '' })
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Header */}
      <div className="p-4">
        <button 
          onClick={() => navigate('/')}
          className="p-2 -ml-2 hover:bg-gray-100 rounded-full"
        >
          <ArrowLeft size={24} />
        </button>
      </div>

      {/* Content */}
      <div className="flex-1 flex flex-col justify-center px-6 pb-12">
        {/* Logo */}
        <div className="flex justify-center mb-8">
          <Link to="/" className="flex items-center gap-3">
            <div className="w-14 h-14 bg-gradient-to-br from-rented-400 to-rented-600 rounded-2xl flex items-center justify-center shadow-lg shadow-rented-500/30">
              <span className="text-white font-bold text-2xl">R</span>
            </div>
          </Link>
        </div>

        {/* Title */}
        <div className="text-center mb-8">
          <h1 className="font-display text-2xl font-bold text-gray-900">
            {mode === 'login' ? 'Bentornato!' : 'Crea un account'}
          </h1>
          <p className="text-gray-500 mt-2">
            {mode === 'login' 
              ? 'Accedi per continuare a noleggiare' 
              : 'Unisciti alla community di Rented'}
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === 'register' && (
            <div className="relative">
              <User className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
              <input
                type="text"
                name="fullName"
                value={formData.fullName}
                onChange={handleChange}
                placeholder="Nome completo"
                required
                className="input pl-12"
              />
            </div>
          )}

          <div className="relative">
            <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="Email"
              required
              className="input pl-12"
            />
          </div>

          <div className="relative">
            <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
            <input
              type={showPassword ? 'text' : 'password'}
              name="password"
              value={formData.password}
              onChange={handleChange}
              placeholder="Password"
              required
              className="input pl-12 pr-12"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
            >
              {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
            </button>
          </div>

          {error && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-xl">
              <p className="text-sm text-red-600">{error}</p>
            </div>
          )}

          {mode === 'login' && (
            <div className="text-right">
              <button type="button" className="text-sm text-rented-500 hover:underline">
                Password dimenticata?
              </button>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full btn-primary flex items-center justify-center gap-2"
          >
            {loading ? (
              <>
                <Loader2 size={20} className="animate-spin" />
                {mode === 'login' ? 'Accesso...' : 'Registrazione...'}
              </>
            ) : (
              mode === 'login' ? 'Accedi' : 'Registrati'
            )}
          </button>
        </form>

        {/* Divider */}
        <div className="flex items-center gap-4 my-6">
          <div className="flex-1 h-px bg-gray-200" />
          <span className="text-sm text-gray-500">oppure</span>
          <div className="flex-1 h-px bg-gray-200" />
        </div>

        {/* Social Login */}
        <button
          type="button"
          className="w-full btn-secondary flex items-center justify-center gap-3"
        >
          <svg width="20" height="20" viewBox="0 0 24 24">
            <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
            <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
            <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
            <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
          </svg>
          Continua con Google
        </button>

        {/* Switch Mode */}
        <p className="text-center mt-6 text-gray-600">
          {mode === 'login' ? "Non hai un account?" : "Hai già un account?"}
          <button
            type="button"
            onClick={switchMode}
            className="text-rented-500 font-medium ml-1 hover:underline"
          >
            {mode === 'login' ? 'Registrati' : 'Accedi'}
          </button>
        </p>
      </div>

      {/* Footer */}
      <div className="p-6 text-center">
        <p className="text-xs text-gray-400">
          Continuando accetti i nostri{' '}
          <a href="#" className="underline">Termini di Servizio</a>
          {' '}e la{' '}
          <a href="#" className="underline">Privacy Policy</a>
        </p>
      </div>
    </div>
  )
}

export default Auth
