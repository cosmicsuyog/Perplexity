import { useState } from 'react'
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter'
import { oneDark } from 'react-syntax-highlighter/dist/esm/styles/prism'

export const CopyButton = ({ text }) => {
  const [copied, setCopied] = useState(false)

  const handleCopy = async () => {
    await navigator.clipboard.writeText(text)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <button
      onClick={handleCopy}
      className="flex items-center gap-1.5 text-[10px] font-bold tracking-[0.24em] uppercase transition-colors px-2 py-1 ops-ghost"
    >
      {copied ? (
        <>
          <svg viewBox="0 0 24 24" fill="none" className="w-3 h-3" stroke="currentColor" strokeWidth={2.5}><path d="M20 6L9 17l-5-5" strokeLinecap="round" strokeLinejoin="round" /></svg>
          COPIED
        </>
      ) : (
        <>
          <svg viewBox="0 0 24 24" fill="none" className="w-3 h-3" stroke="currentColor" strokeWidth={2}><rect x="9" y="9" width="13" height="13" rx="2" /><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" /></svg>
          COPY
        </>
      )}
    </button>
  )
}

export const markdownComponents = {
  p: ({ children }) => (
    <p className="text-sm leading-relaxed mb-3 last:mb-0" style={{ color: 'var(--sys-on-surface)', letterSpacing: '0.05em', textTransform: 'none' }}>
      {children}
    </p>
  ),
  h1: ({ children }) => (
    <h1 className="text-3xl font-bebas tracking-[0.05em] mb-3 mt-4 first:mt-0 pb-1 uppercase" style={{ color: 'var(--sys-on-surface)', borderBottom: '1px solid rgba(240, 240, 250, 0.25)' }}>
      {children}
    </h1>
  ),
  h2: ({ children }) => (
    <h2 className="text-2xl font-bebas tracking-[0.05em] mb-2 mt-4 first:mt-0 uppercase" style={{ color: 'var(--sys-on-surface)' }}>
      {children}
    </h2>
  ),
  h3: ({ children }) => (
    <h3 className="text-sm font-bold mb-2 mt-3 first:mt-0 tracking-[0.18em] uppercase" style={{ color: 'var(--sys-on-surface)' }}>
      {children}
    </h3>
  ),
  ul: ({ children }) => <ul className="mb-3 space-y-1.5 pl-1">{children}</ul>,
  ol: ({ children }) => <ol className="mb-3 space-y-1.5 pl-1 list-decimal list-inside">{children}</ol>,
  li: ({ children }) => (
    <li className="flex items-start gap-2 text-sm leading-relaxed" style={{ color: 'var(--sys-on-surface)', textTransform: 'none', letterSpacing: '0.05em' }}>
      <span className="flex-shrink-0 mt-1.5 w-1.5 h-1.5 rounded-full" style={{ background: '#f0f0fa' }} />
      <span>{children}</span>
    </li>
  ),
  code: ({ inline, className, children, ...props }) => {
    const match = /language-(\w+)/.exec(className || '')
    const language = match ? match[1] : ''
    const codeText = String(children).replace(/\n$/, '')

    if (!inline && language) {
      return (
        <div className="my-3 overflow-hidden" style={{ border: '1px solid rgba(240,240,250,0.25)', borderRadius: '4px' }}>
          <div className="flex items-center justify-between px-4 py-2" style={{ background: 'rgba(240,240,250,0.08)', borderBottom: '1px solid rgba(240,240,250,0.18)' }}>
            <span className="text-[10px] font-bold tracking-[0.24em] uppercase" style={{ color: '#f0f0fa' }}>{language}</span>
            <CopyButton text={codeText} />
          </div>
          <SyntaxHighlighter
            style={oneDark}
            language={language}
            PreTag="div"
            customStyle={{ margin: 0, borderRadius: 0, fontSize: '12px', background: '#050505', padding: '16px', textTransform: 'none' }}
            {...props}
          >
            {codeText}
          </SyntaxHighlighter>
        </div>
      )
    }

    if (!inline) {
      return (
        <div className="my-3 overflow-hidden" style={{ border: '1px solid rgba(240,240,250,0.25)', borderRadius: '4px' }}>
          <div className="flex items-center justify-between px-4 py-2" style={{ background: 'rgba(240,240,250,0.08)', borderBottom: '1px solid rgba(240,240,250,0.18)' }}>
            <span className="text-[10px] font-bold tracking-[0.24em] uppercase" style={{ color: '#f0f0fa' }}>code</span>
            <CopyButton text={codeText} />
          </div>
          <pre className="px-4 py-4 overflow-x-auto text-xs" style={{ background: '#050505', color: '#f0f0fa', fontFamily: 'monospace', margin: 0, textTransform: 'none' }}>
            <code>{children}</code>
          </pre>
        </div>
      )
    }

    return (
      <code
        className="px-1.5 py-0.5 text-xs font-mono"
        style={{ background: 'rgba(240,240,250,0.1)', color: '#f0f0fa', border: '1px solid rgba(240,240,250,0.25)', borderRadius: '4px', textTransform: 'none' }}
        {...props}
      >
        {children}
      </code>
    )
  },
  blockquote: ({ children }) => (
    <blockquote className="my-3 pl-4 py-1" style={{ borderLeft: '3px solid #f0f0fa', background: 'rgba(240,240,250,0.06)', borderRadius: '0 4px 4px 0' }}>
      <div className="text-sm italic" style={{ color: 'var(--sys-on-surface-variant)' }}>{children}</div>
    </blockquote>
  ),
  table: ({ children }) => (
    <div className="my-3 overflow-x-auto" style={{ border: '1px solid rgba(240,240,250,0.2)', borderRadius: '4px' }}>
      <table className="w-full text-xs border-collapse">{children}</table>
    </div>
  ),
  thead: ({ children }) => <thead style={{ background: 'rgba(240,240,250,0.08)' }}>{children}</thead>,
  th: ({ children }) => (
    <th className="px-4 py-2.5 text-left font-bold tracking-[0.24em] text-[10px] uppercase" style={{ color: '#f0f0fa', borderBottom: '1px solid rgba(240,240,250,0.2)' }}>
      {children}
    </th>
  ),
  tbody: ({ children }) => <tbody>{children}</tbody>,
  tr: ({ children }) => (
    <tr
      style={{ borderBottom: '1px solid rgba(240,240,250,0.1)' }}
      onMouseEnter={e => e.currentTarget.style.background = 'rgba(240,240,250,0.06)'}
      onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
    >
      {children}
    </tr>
  ),
  td: ({ children }) => <td className="px-4 py-2.5 text-xs" style={{ color: 'var(--sys-on-surface)', textTransform: 'none' }}>{children}</td>,
  hr: () => <hr className="my-4" style={{ border: 'none', borderTop: '1px solid rgba(240,240,250,0.2)' }} />,
  strong: ({ children }) => <strong className="font-bold" style={{ color: 'var(--sys-on-surface)' }}>{children}</strong>,
  em: ({ children }) => <em className="italic" style={{ color: '#ffffff' }}>{children}</em>,
  a: ({ href, children }) => (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="underline underline-offset-2 transition-colors"
      style={{ color: '#f0f0fa' }}
      onMouseEnter={e => e.currentTarget.style.color = '#ffffff'}
      onMouseLeave={e => e.currentTarget.style.color = '#f0f0fa'}
    >
      {children}
    </a>
  ),
}
