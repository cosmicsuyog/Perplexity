import { useState, useEffect } from 'react'
import { Link, useNavigate, Navigate } from 'react-router'
import { useSelector, useDispatch } from 'react-redux'
import TextType from '../components/TextType'
import { useAuth } from '../hook/useAuth'
import { setError } from '../auth.slice'

export const Login = () => {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [rememberMe, setRememberMe] = useState(false)
  const [resendStatus, setResendStatus] = useState(null)

  const user = useSelector(state => state.auth.user)
  const loading = useSelector(state => state.auth.loading)
  const authError = useSelector(state => state.auth.error)
  const isUnverified = useSelector(state => state.auth.isUnverified)

  const { handleLogin, handleResendVerification } = useAuth()
  const dispatch = useDispatch()
  const navigate = useNavigate()

  useEffect(() => {
    dispatch(setError(null))
    document.documentElement.classList.add('dark')
    localStorage.setItem('theme', 'dark')
  }, [dispatch])

  if (!loading && user) return <Navigate to="/" replace />

  const submitForm = async (event) => {
    event.preventDefault()
    try {
      await handleLogin({ email, password })
      navigate('/')
    } catch (err) {
      console.error('Login failed:', err)
    }
  }

  const onResendClick = async () => {
    if (!email) return
    try {
      setResendStatus('loading')
      await handleResendVerification({ email })
      setResendStatus('success')
    } catch (err) {
      setResendStatus('error')
    }
  }

  return (
    <div className="min-h-screen flex flex-col ops-visual text-on-background">
      <header className="w-full flex justify-between items-center px-6 md:px-8 py-6">
        <div className="font-bebas tracking-[0.05em] text-4xl leading-none text-on-background">
          COSMICX AI
        </div>
        <Link to="/register" className="ops-ghost px-5 py-3 text-xs font-semibold tracking-[0.18em]">
          REQUEST ACCESS
        </Link>
      </header>

      <main className="flex-grow flex items-center px-6 md:px-12 py-10">
        <div className="w-full max-w-3xl">
          <span className="ops-label block mb-4">AUTH_MODULE_V2 / ACCESS PORTAL</span>
          <h1 className="font-bebas text-[clamp(56px,9vw,116px)] leading-[0.95] tracking-[0.05em] mb-8">
            LOGIN TO THE <br />
            <TextType
              text={['COSMICX']}
              texts={['COSMICX']}
              typingSpeed={75}
              deletingSpeed={50}
              pauseDuration={1500}
              showCursor
              cursorCharacter="|"
              variableSpeedEnabled={false}
              variableSpeedMin={60}
              variableSpeedMax={120}
              cursorBlinkDuration={0.5}
            />
          </h1>

          {authError && (
            <div className="mb-6 p-4" style={{ background: 'rgba(240, 240, 250, 0.08)', borderLeft: '3px solid #f0f0fa', borderRadius: '4px' }}>
              <div className="flex flex-col gap-3">
                <div className="flex items-center gap-2 ops-body">
                  <span className="material-symbols-outlined text-sm">warning</span>
                  ERROR: {authError}
                </div>
                {isUnverified && (
                  <button type="button" onClick={onResendClick} disabled={resendStatus === 'loading'} className="self-start ops-ghost px-4 py-2 text-[10px] font-bold tracking-[0.18em]">
                    {resendStatus === 'loading' ? 'TRANSMITTING...' : 'RESEND VERIFICATION LINK'}
                  </button>
                )}
              </div>
            </div>
          )}

          {resendStatus === 'success' && (
            <div className="mb-6 p-4 ops-body" style={{ background: 'rgba(240, 240, 250, 0.08)', borderLeft: '3px solid #f0f0fa', borderRadius: '4px' }}>
              SUCCESS: VERIFICATION LINK HAS BEEN RE-TRANSMITTED.
            </div>
          )}

          <form className="space-y-6 max-w-xl" onSubmit={submitForm}>
            <label className="block space-y-2">
              <span className="ops-label">EMAIL ADDRESS</span>
              <input
                className="w-full bg-black/40 px-4 py-4 outline-none text-sm"
                style={{ border: '1px solid rgba(240, 240, 250, 0.35)', borderRadius: '4px', color: 'var(--sys-on-surface)' }}
                placeholder="ARCHITECT@COSMICX.AI"
                type="email"
                name="email"
                autoComplete="username"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </label>

            <label className="block space-y-2">
              <span className="ops-label">SECURE KEY</span>
              <input
                className="w-full bg-black/40 px-4 py-4 outline-none text-sm"
                style={{ border: '1px solid rgba(240, 240, 250, 0.35)', borderRadius: '4px', color: 'var(--sys-on-surface)' }}
                placeholder="............"
                type="password"
                name="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </label>

            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 pt-2">
              <label className="flex items-center gap-2 text-xs font-bold tracking-[0.18em] cursor-pointer">
                <input
                  className="w-5 h-5 accent-white"
                  id="remember"
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                />
                PERSIST SESSION
              </label>
              <a className="text-xs font-bold tracking-[0.18em] underline underline-offset-4" href="#">LOST CREDENTIALS?</a>
            </div>

            <button type="submit" disabled={loading} className="ops-ghost w-full py-5 text-sm font-bold tracking-[0.22em] flex items-center justify-center gap-3 disabled:opacity-50">
              {loading ? 'INITIALIZING...' : 'INITIALIZE LOGIN'}
              <span className="material-symbols-outlined">arrow_forward</span>
            </button>
          </form>
        </div>
      </main>

      <footer className="w-full flex flex-col md:flex-row justify-between items-center gap-4 px-6 md:px-12 py-6" style={{ borderTop: '1px solid rgba(240, 240, 250, 0.16)' }}>
        <div className="ops-label">2026 COSMICX AI / ENGINEERED FOR PRECISION</div>
        <div className="flex gap-8">
          <a className="ops-label hover:text-white transition-colors" href="#">PRIVACY</a>
          <a className="ops-label hover:text-white transition-colors" href="#">TERMS</a>
          <a className="ops-label hover:text-white transition-colors" href="#">SUPPORT</a>
        </div>
      </footer>
    </div>
  )
}

export default Login
