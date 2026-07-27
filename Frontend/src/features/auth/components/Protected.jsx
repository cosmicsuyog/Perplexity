import { useSelector } from 'react-redux'
import { Navigate } from 'react-router'

const OpsLoader = () => (
  <div className="fixed inset-0 flex flex-col items-center justify-center ops-visual" style={{ background: 'var(--sys-background)' }}>
    <div className="relative flex flex-col items-center gap-5 z-10">
      <div
        className="w-16 h-16 flex items-center justify-center text-sm font-bold animate-pulse ops-ghost"
        style={{ borderRadius: '4px', letterSpacing: '0.18em' }}
      >
        AI
      </div>
      <div className="text-center">
        <p className="font-bebas text-5xl tracking-[0.05em] leading-none" style={{ color: 'var(--sys-on-surface)' }}>
          COSMICX AI
        </p>
        <p className="ops-label mt-2">
          ESTABLISHING SECURE CONNECTION...
        </p>
      </div>
      <div className="flex gap-1.5">
        {[0, 1, 2].map(i => (
          <span
            key={i}
            className="w-1.5 h-1.5 rounded-full animate-bounce"
            style={{
              background: '#f0f0fa',
              animationDelay: `${i * 0.15}s`,
              opacity: 0.7,
            }}
          />
        ))}
      </div>
    </div>
  </div>
)

const Protected = ({ children }) => {
  const user = useSelector(state => state.auth.user)
  const loading = useSelector(state => state.auth.loading)

  if (loading) return <OpsLoader />
  if (!user) return <Navigate to="/login" replace />
  return children
}

export default Protected
