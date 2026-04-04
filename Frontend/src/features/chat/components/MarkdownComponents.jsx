import { useState } from 'react'
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter'
import { oneDark } from 'react-syntax-highlighter/dist/esm/styles/prism'

/* ─── Copy button for code blocks ─── */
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
      className="flex items-center gap-1.5 text-[10px] font-bold tracking-widest uppercase transition-colors px-2 py-1 rounded"
      style={{
        color: copied ? '#4ade80' : '#a78bfa',
        background: copied ? 'rgba(74,222,128,0.1)' : 'rgba(167,139,250,0.1)',
        fontFamily: 'Space Grotesk, sans-serif',
      }}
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

/* ─── Markdown components ─── */
export const markdownComponents = {
  // Paragraphs
  p: ({ children }) => (
    <p className="text-sm leading-relaxed mb-3 last:mb-0" style={{ color: 'var(--sys-on-surface)' }}>
      {children}
    </p>
  ),

  // Headings
  h1: ({ children }) => (
    <h1 className="text-lg font-black tracking-tight mb-3 mt-4 first:mt-0 pb-1" style={{ color: 'var(--sys-on-surface)', borderBottom: '1px solid rgba(139,92,246,0.25)', fontFamily: 'Space Grotesk, sans-serif' }}>
      {children}
    </h1>
  ),
  h2: ({ children }) => (
    <h2 className="text-base font-bold tracking-tight mb-2 mt-4 first:mt-0" style={{ color: 'var(--sys-on-surface)', fontFamily: 'Space Grotesk, sans-serif' }}>
      {children}
    </h2>
  ),
  h3: ({ children }) => (
    <h3 className="text-sm font-bold mb-2 mt-3 first:mt-0" style={{ color: '#a78bfa', fontFamily: 'Space Grotesk, sans-serif' }}>
      {children}
    </h3>
  ),

  // Lists
  ul: ({ children }) => (
    <ul className="mb-3 space-y-1.5 pl-1">
      {children}
    </ul>
  ),
  ol: ({ children }) => (
    <ol className="mb-3 space-y-1.5 pl-1 list-decimal list-inside">
      {children}
    </ol>
  ),
  li: ({ children }) => (
    <li className="flex items-start gap-2 text-sm leading-relaxed" style={{ color: 'var(--sys-on-surface)' }}>
      <span className="flex-shrink-0 mt-1.5 w-1.5 h-1.5 rounded-full" style={{ background: '#7c3aed' }} />
      <span>{children}</span>
    </li>
  ),

  // Inline code
  code: ({ inline, className, children, ...props }) => {
    const match = /language-(\w+)/.exec(className || '')
    const language = match ? match[1] : ''

    // Block code with syntax highlighting
    if (!inline && language) {
      return (
        <div className="my-3 rounded-xl overflow-hidden" style={{ border: '1px solid rgba(139,92,246,0.25)' }}>
          {/* Code block header */}
          <div
            className="flex items-center justify-between px-4 py-2"
            style={{ background: 'rgba(124,58,237,0.2)', borderBottom: '1px solid rgba(139,92,246,0.2)' }}
          >
            <span className="text-[10px] font-bold tracking-widest uppercase" style={{ color: '#a78bfa', fontFamily: 'Space Grotesk, sans-serif' }}>
              {language}
            </span>
            <CopyButton text={String(children).replace(/\n$/, '')} />
          </div>
          <SyntaxHighlighter
            style={oneDark}
            language={language}
            PreTag="div"
            customStyle={{
              margin: 0,
              borderRadius: 0,
              fontSize: '12px',
              background: 'rgba(15,10,30,0.85)',
              padding: '16px',
            }}
            {...props}
          >
            {String(children).replace(/\n$/, '')}
          </SyntaxHighlighter>
        </div>
      )
    }

    // Plain block code (no language)
    if (!inline) {
      return (
        <div className="my-3 rounded-xl overflow-hidden" style={{ border: '1px solid rgba(139,92,246,0.25)' }}>
          <div
            className="flex items-center justify-between px-4 py-2"
            style={{ background: 'rgba(124,58,237,0.2)', borderBottom: '1px solid rgba(139,92,246,0.2)' }}
          >
            <span className="text-[10px] font-bold tracking-widest uppercase" style={{ color: '#a78bfa', fontFamily: 'Space Grotesk, sans-serif' }}>
              code
            </span>
            <CopyButton text={String(children).replace(/\n$/, '')} />
          </div>
          <pre
            className="px-4 py-4 overflow-x-auto text-xs"
            style={{ background: 'rgba(15,10,30,0.85)', color: '#e2e8f0', fontFamily: 'monospace', margin: 0 }}
          >
            <code>{children}</code>
          </pre>
        </div>
      )
    }

    // Inline code
    return (
      <code
        className="px-1.5 py-0.5 rounded text-xs font-mono"
        style={{ background: 'rgba(124,58,237,0.2)', color: '#c4b5fd', border: '1px solid rgba(139,92,246,0.3)' }}
        {...props}
      >
        {children}
      </code>
    )
  },

  // Blockquote
  blockquote: ({ children }) => (
    <blockquote
      className="my-3 pl-4 py-1"
      style={{ borderLeft: '3px solid #7c3aed', background: 'rgba(124,58,237,0.08)', borderRadius: '0 8px 8px 0' }}
    >
      <div className="text-sm italic" style={{ color: 'var(--sys-on-surface-variant)' }}>
        {children}
      </div>
    </blockquote>
  ),

  // Tables
  table: ({ children }) => (
    <div className="my-3 overflow-x-auto rounded-xl" style={{ border: '1px solid rgba(139,92,246,0.2)' }}>
      <table className="w-full text-xs border-collapse">
        {children}
      </table>
    </div>
  ),
  thead: ({ children }) => (
    <thead style={{ background: 'rgba(124,58,237,0.2)' }}>
      {children}
    </thead>
  ),
  th: ({ children }) => (
    <th
      className="px-4 py-2.5 text-left font-bold tracking-widest text-[10px] uppercase"
      style={{ color: '#a78bfa', borderBottom: '1px solid rgba(139,92,246,0.2)', fontFamily: 'Space Grotesk, sans-serif' }}
    >
      {children}
    </th>
  ),
  tbody: ({ children }) => <tbody>{children}</tbody>,
  tr: ({ children }) => (
    <tr style={{ borderBottom: '1px solid rgba(139,92,246,0.1)' }}
      onMouseEnter={e => e.currentTarget.style.background = 'rgba(124,58,237,0.06)'}
      onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
    >
      {children}
    </tr>
  ),
  td: ({ children }) => (
    <td className="px-4 py-2.5 text-xs" style={{ color: 'var(--sys-on-surface)' }}>
      {children}
    </td>
  ),

  // Horizontal rule
  hr: () => (
    <hr className="my-4" style={{ border: 'none', borderTop: '1px solid rgba(139,92,246,0.2)' }} />
  ),

  // Bold & italic
  strong: ({ children }) => (
    <strong className="font-bold" style={{ color: 'var(--sys-on-surface)' }}>{children}</strong>
  ),
  em: ({ children }) => (
    <em className="italic" style={{ color: '#c4b5fd' }}>{children}</em>
  ),

  // Links
  a: ({ href, children }) => (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="underline underline-offset-2 transition-colors"
      style={{ color: '#a78bfa' }}
      onMouseEnter={e => e.currentTarget.style.color = '#7c3aed'}
      onMouseLeave={e => e.currentTarget.style.color = '#a78bfa'}
    >
      {children}
    </a>
  ),
}
