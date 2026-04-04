import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { markdownComponents } from './MarkdownComponents'

export const AiMessage = ({ content, tags = ['SMART LEARNING', 'AI CORE'] }) => (
  <div className="flex items-start gap-3 w-full max-w-2xl">
    <div
      className="flex-shrink-0 w-10 h-10 rounded-xl flex items-center justify-center text-white text-lg"
      style={{ background: 'linear-gradient(135deg,#7c3aed,#4f46e5)' }}
    >
      🚀
    </div>
    <div className="flex-1 min-w-0">
      <div className="flex items-center gap-2 mb-1.5">
        <span className="text-xs font-semibold tracking-widest" style={{ color: '#a78bfa', fontFamily: 'Space Grotesk, sans-serif' }}>
          COSMICX_AGENT
        </span>
        <span className="text-xs" style={{ color: 'var(--sys-on-surface-variant)' }}>System Status: Optimal</span>
      </div>
      <div
        className="relative rounded-2xl rounded-tl-sm p-4 pb-3"
        style={{
          background: 'var(--sys-surface-container)',
          border: '1px solid rgba(139,92,246,0.15)',
          boxShadow: '0 4px 24px rgba(124,58,237,0.08)',
        }}
      >
        <span
          className="absolute right-4 top-4 text-7xl font-black select-none pointer-events-none"
          style={{ opacity: 0.04, fontFamily: 'Space Grotesk, sans-serif', color: 'var(--sys-on-surface)' }}
          aria-hidden
        >
          A
        </span>

        {/* ── ReactMarkdown replaces the plain <p> ── */}
        <div className="relative z-10 prose-custom">
          <ReactMarkdown
            remarkPlugins={[remarkGfm]}
            components={markdownComponents}
          >
            {content}
          </ReactMarkdown>
        </div>

        {tags.length > 0 && (
          <div className="flex gap-2 mt-3 flex-wrap">
            {tags.map((t, idx) => (
              <span
                key={`${t}-${idx}`}
                className="text-[10px] font-bold tracking-widest px-2 py-1 rounded"
                style={{
                  border: '1px solid rgba(139,92,246,0.4)',
                  color: 'var(--sys-on-surface-variant)',
                  fontFamily: 'Space Grotesk, sans-serif',
                  background: 'rgba(139,92,246,0.08)',
                }}
              >
                {t}
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  </div>
)

export const UserMessage = ({ content, username = 'IDENTITY_VERIFIED' }) => (
  <div className="flex flex-col items-end w-full">
    <div className="flex items-center gap-2 mb-1.5 mr-1">
      <div className="text-right">
        <p className="text-xs font-semibold tracking-widest" style={{ color: '#a78bfa', fontFamily: 'Space Grotesk, sans-serif' }}>
          {username}
        </p>
      </div>
      <div
        className="w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0"
        style={{ background: 'linear-gradient(135deg,#7c3aed,#9333ea)', color: '#fff' }}
      >
        U
      </div>
    </div>
    <div
      className="max-w-xl rounded-2xl rounded-tr-sm px-4 py-3"
      style={{
        background: 'linear-gradient(135deg,#7c3aed,#6d28d9)',
        boxShadow: '0 4px 24px rgba(124,58,237,0.3)',
        border: '1px solid rgba(167,139,250,0.3)',
      }}
    >
      <p className="text-sm leading-relaxed font-medium text-white">{content}</p>
    </div>
  </div>
)

export const ProcessingIndicator = () => (
  <div className="flex items-center gap-3">
    <div
      className="flex items-center gap-2.5 px-4 py-2.5 rounded-full"
      style={{
        background: 'var(--sys-surface-container)',
        border: '1px solid rgba(139,92,246,0.25)',
        boxShadow: '0 0 20px rgba(124,58,237,0.15)',
      }}
    >
      <div className="relative flex items-center justify-center w-4 h-4">
        <span className="absolute inline-flex h-full w-full rounded-full opacity-60 animate-ping" style={{ background: '#7c3aed' }} />
        <span className="relative inline-flex rounded-full h-2 w-2" style={{ background: '#a78bfa' }} />
      </div>
      <span
        className="text-xs font-bold tracking-widest"
        style={{ color: 'var(--sys-on-surface)', fontFamily: 'Space Grotesk, sans-serif' }}
      >
        COSMICX AGENT IS ANALYZING YOUR INPUT...
      </span>
    </div>
  </div>
)
