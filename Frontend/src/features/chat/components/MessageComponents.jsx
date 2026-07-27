import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { markdownComponents } from './MarkdownComponents'

export const AiMessage = ({ content, tags = ['SMART LEARNING', 'AI CORE'] }) => (
  <div className="flex items-start gap-3 w-full max-w-3xl">
    <div
      className="flex-shrink-0 w-10 h-10 flex items-center justify-center text-sm font-bold ops-ghost"
      style={{ borderRadius: '4px', letterSpacing: '0.16em' }}
    >
      AI
    </div>
    <div className="flex-1 min-w-0">
      <div className="flex items-center gap-2 mb-1.5">
        <span className="text-xs font-semibold tracking-[0.18em]" style={{ color: 'var(--sys-on-surface)' }}>
          COSMICX_AGENT
        </span>
        <span className="text-[10px] tracking-[0.22em]" style={{ color: 'var(--sys-on-surface-variant)' }}>
          SYSTEM STATUS: OPTIMAL
        </span>
      </div>
      <div
        className="relative p-4 pb-3"
        style={{
          background: 'rgba(0, 0, 0, 0.42)',
          border: '1px solid rgba(240, 240, 250, 0.18)',
          borderRadius: '4px',
        }}
      >
        <span
          className="absolute right-4 top-4 text-7xl select-none pointer-events-none font-bebas"
          style={{ opacity: 0.04, color: 'var(--sys-on-surface)', letterSpacing: '0.05em' }}
          aria-hidden
        >
          A
        </span>

        <div className="relative z-10 prose-custom">
          <ReactMarkdown remarkPlugins={[remarkGfm]} components={markdownComponents}>
            {content}
          </ReactMarkdown>
        </div>

        {tags.length > 0 && (
          <div className="flex gap-2 mt-3 flex-wrap">
            {tags.map((t, idx) => (
              <span
                key={`${t}-${idx}`}
                className="text-[10px] font-bold tracking-[0.24em] px-2 py-1"
                style={{
                  border: '1px solid rgba(240, 240, 250, 0.24)',
                  color: 'var(--sys-on-surface-variant)',
                  background: 'rgba(240, 240, 250, 0.06)',
                  borderRadius: '4px',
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
      <p className="text-xs font-semibold tracking-[0.18em]" style={{ color: 'var(--sys-on-surface)' }}>
        {username}
      </p>
      <div
        className="w-8 h-8 flex items-center justify-center text-sm font-bold flex-shrink-0 ops-ghost"
        style={{ borderRadius: '4px' }}
      >
        U
      </div>
    </div>
    <div
      className="max-w-xl px-4 py-3"
      style={{
        background: 'rgba(240, 240, 250, 0.1)',
        border: '1px solid rgba(240, 240, 250, 0.35)',
        borderRadius: '4px',
      }}
    >
      <p className="text-sm leading-relaxed font-medium" style={{ color: 'var(--sys-on-surface)', letterSpacing: '0.08em', textTransform: 'none' }}>
        {content}
      </p>
    </div>
  </div>
)

export const ProcessingIndicator = () => (
  <div className="flex items-center gap-3">
    <div className="flex items-center gap-2.5 px-4 py-2.5 ops-ghost">
      <div className="relative flex items-center justify-center w-4 h-4">
        <span className="absolute inline-flex h-full w-full rounded-full opacity-50 animate-ping" style={{ background: '#f0f0fa' }} />
        <span className="relative inline-flex rounded-full h-2 w-2" style={{ background: '#f0f0fa' }} />
      </div>
      <span className="text-xs font-bold tracking-[0.2em]" style={{ color: 'var(--sys-on-surface)' }}>
        COSMICX AGENT IS ANALYZING YOUR INPUT...
      </span>
    </div>
  </div>
)
