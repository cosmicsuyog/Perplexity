import { useSelector } from "react-redux";
import { Navigate } from "react-router";

/** Blueprint-styled full-screen loader shown while auth state resolves */
const BlueprintLoader = () => (
  <div
    className="fixed inset-0 flex flex-col items-center justify-center"
    style={{ background: 'var(--sys-background)' }}
  >
    {/* grid overlay */}
    <div className="absolute inset-0 blueprint-grid opacity-40" />
    <div className="relative flex flex-col items-center gap-5 z-10">
      {/* pulsing logo */}
      <div
        className="w-16 h-16 rounded-2xl flex items-center justify-center text-3xl animate-pulse"
        style={{
          background: 'linear-gradient(135deg,rgba(124,58,237,0.3),rgba(109,40,217,0.3))',
          border: '1.5px solid rgba(124,58,237,0.4)',
          boxShadow: '0 0 32px rgba(124,58,237,0.25)',
        }}
      >
        🚀
      </div>
      <div className="text-center">
        <p
          className="text-sm font-bold tracking-widest"
          style={{ color: 'var(--sys-on-surface)', fontFamily: 'Space Grotesk, sans-serif' }}
        >
          COSMICX AI
        </p>
        <p
          className="text-[10px] tracking-widest mt-1 opacity-60"
          style={{ color: 'var(--sys-on-surface-variant)', fontFamily: 'Space Grotesk, sans-serif' }}
        >
          ESTABLISHING SECURE CONNECTION...
        </p>
      </div>
      {/* progress dots */}
      <div className="flex gap-1.5">
        {[0, 1, 2].map(i => (
          <span
            key={i}
            className="w-1.5 h-1.5 rounded-full animate-bounce"
            style={{
              background: '#7c3aed',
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

  if (loading) return <BlueprintLoader />
  if (!user) return <Navigate to="/login" replace />
  return children
}

export default Protected;