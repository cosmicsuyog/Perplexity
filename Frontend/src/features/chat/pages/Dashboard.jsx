import { useState, useRef, useEffect } from 'react'
import { useSelector } from 'react-redux'
import { useChat } from '../hooks/useChat'
import { useAuth } from '../../auth/hook/useAuth'
import { AiMessage, UserMessage, ProcessingIndicator } from '../components/MessageComponents'
import { SidebarContent } from '../components/SidebarComponents'

/* ─── main component ─── */
const Dashboard = () => {
  const chat = useChat()
  const { handleLogout } = useAuth()
  const chats = useSelector((state) => state.chat.chats)
  const currentChatId = useSelector((state) => state.chat.currentChatId)
  const isChatLoading = useSelector((state) => state.chat.isLoading)
  const { user } = useSelector((s) => s.auth)

  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [isDark, setIsDark] = useState(true)
  const [inputValue, setInputValue] = useState('')

  const messagesEndRef = useRef(null)
  const textareaRef = useRef(null)

  useEffect(() => {
    chat.initializeSocketConnection()
    chat.handleGetChats()
  }, [])

  useEffect(() => {
    if (isDark) document.documentElement.classList.add('dark')
    else document.documentElement.classList.remove('dark')
  }, [isDark])

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [chats, currentChatId])

  const autoResize = () => {
    const t = textareaRef.current
    if (!t) return
    t.style.height = 'auto'
    t.style.height = Math.min(t.scrollHeight, 120) + 'px'
  }

  const handleSend = () => {
    const trimmed = inputValue.trim()
    if (!trimmed) return
    chat.handleSendMessage({ message: trimmed, chatId: currentChatId })
    setInputValue('')
    if (textareaRef.current) textareaRef.current.style.height = 'auto'
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  const handleSelectChat = (chatId) => {
    chat.handleOpenChat(chatId, chats)
    setMobileMenuOpen(false)
  }

  const chatList = Object.values(chats)
  const currentMessages = currentChatId ? chats[currentChatId]?.messages || [] : []

  const displayName = user?.name || user?.username || 'creative director'
  const displayInitial = displayName.charAt(0).toUpperCase()


  return (
    <div className="flex h-screen overflow-hidden blueprint-grid print-expand" style={{ background: 'var(--sys-background)', fontFamily: 'Inter, sans-serif' }}>

      {/* Desktop sidebar */}
      <aside
        className="hidden md:flex flex-col flex-shrink-0 transition-all duration-300 overflow-hidden hide-on-print"
        style={{
          width: sidebarOpen ? '300px' : '0px',
          minWidth: sidebarOpen ? '300px' : '0px',
          background: 'var(--sys-surface-container-low)',
          borderRight: sidebarOpen ? '1px solid rgba(139,92,246,0.12)' : 'none',
        }}
      >
        {sidebarOpen && <SidebarContent 
            chat={chat} chatList={chatList} currentChatId={currentChatId} handleSelectChat={handleSelectChat} isDark={isDark} setIsDark={setIsDark} setSidebarOpen={setSidebarOpen} setMobileMenuOpen={setMobileMenuOpen} displayInitial={displayInitial} displayName={displayName} handleLogout={handleLogout}
          />}
      </aside>

      {/* Mobile sidebar overlay */}
      {mobileMenuOpen && (
        <div className="md:hidden fixed inset-0 z-50 flex hide-on-print">
          <div
            className="absolute inset-0"
            style={{ background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)' }}
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside
            className="relative z-10 flex flex-col flex-shrink-0"
            style={{ width: '260px', background: 'var(--sys-surface-container-low)', borderRight: '1px solid rgba(139,92,246,0.12)' }}
          >
            <SidebarContent 
            chat={chat} chatList={chatList} currentChatId={currentChatId} handleSelectChat={handleSelectChat} isDark={isDark} setIsDark={setIsDark} setSidebarOpen={setSidebarOpen} setMobileMenuOpen={setMobileMenuOpen} displayInitial={displayInitial} displayName={displayName} handleLogout={handleLogout}
          />
          </aside>
        </div>
      )}

      {/* Main content */}
      <div className="flex flex-col flex-1 min-w-0 h-full overflow-hidden print-expand">

        {/* Header */}
        <header
          className="flex-shrink-0 flex items-center justify-between px-4 md:px-6 py-3 hide-on-print"
          style={{ background: 'var(--sys-surface-container-low)', borderBottom: '1px solid rgba(139,92,246,0.12)', height: '60px' }}
        >
          <div className="flex items-center gap-3">
            <button
              className="md:hidden p-1.5 rounded-lg"
              onClick={() => setMobileMenuOpen(m => !m)}
              style={{ color: 'var(--sys-on-surface-variant)' }}
            >
              <svg viewBox="0 0 24 24" fill="none" className="w-5 h-5" stroke="currentColor" strokeWidth={2}><path d="M4 6h16M4 12h16M4 18h16" strokeLinecap="round" /></svg>
            </button>

            {!sidebarOpen && (
              <button
                className="hidden md:flex p-1.5 rounded-lg"
                onClick={() => setSidebarOpen(true)}
                style={{ color: 'var(--sys-on-surface-variant)' }}
                onMouseEnter={e => e.currentTarget.style.background = 'rgba(139,92,246,0.1)'}
                onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
              >
                <svg viewBox="0 0 24 24" fill="none" className="w-5 h-5" stroke="currentColor" strokeWidth={2}><path d="M13 5l7 7-7 7M5 5l7 7-7 7" strokeLinecap="round" strokeLinejoin="round" /></svg>
              </button>
            )}

            <div className="flex items-center gap-2.5">
              <span className="font-black text-xl tracking-tight" style={{ fontFamily: 'Space Grotesk, sans-serif', color: 'var(--sys-on-surface)' }}>
                COSMICX AI
              </span>
              <span
                className="text-[9px] font-bold tracking-widest px-2 py-0.5 rounded"
                style={{ background: 'rgba(124,58,237,0.2)', border: '1px solid rgba(124,58,237,0.5)', color: '#a78bfa', fontFamily: 'Space Grotesk, sans-serif' }}
              >
                AI PROTOCOL V.2
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => window.print()}
              className="hidden sm:flex items-center justify-center w-9 h-9 rounded-full transition-all duration-200"
              style={{ background: 'var(--sys-surface-container)', border: '1px solid rgba(139,92,246,0.15)', color: 'var(--sys-on-surface-variant)' }}
              onMouseEnter={e => { e.currentTarget.style.color = 'var(--sys-on-surface)'; e.currentTarget.style.borderColor = 'rgba(124,58,237,0.5)'; }}
              onMouseLeave={e => { e.currentTarget.style.color = 'var(--sys-on-surface-variant)'; e.currentTarget.style.borderColor = 'rgba(139,92,246,0.15)'; }}
              title="Save Chat as PDF"
            >
              <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>picture_as_pdf</span>
            </button>
            <div
              className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full"
              style={{ background: 'var(--sys-surface-container)', border: '1px solid rgba(139,92,246,0.15)', minWidth: '200px' }}
            >
              <svg viewBox="0 0 24 24" fill="none" className="w-3.5 h-3.5 flex-shrink-0" stroke="currentColor" strokeWidth={2} style={{ color: 'var(--sys-on-surface-variant)' }}>
                <circle cx="11" cy="11" r="8" /><path d="m21 21-4.35-4.35" strokeLinecap="round" />
              </svg>
              <input
                placeholder="Search archive..."
                className="bg-transparent text-xs outline-none w-full"
                style={{ color: 'var(--sys-on-surface)', fontFamily: 'Inter, sans-serif' }}
              />
            </div>
            <button
              className="w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0"
              style={{ background: 'linear-gradient(135deg,#7c3aed,#9333ea)', color: '#fff', boxShadow: '0 0 12px rgba(124,58,237,0.4)' }}
            >
              {displayInitial}
            </button>
          </div>
        </header>

        {/* Chat messages */}
        <div className="flex-1 overflow-y-auto px-4 md:px-8 py-6 space-y-6 print-expand" style={{ scrollBehavior: 'smooth' }}>
          <div className="flex justify-center">
            <span
              className="text-[10px] font-bold tracking-widest px-4 py-1.5 rounded"
              style={{ fontFamily: 'Space Grotesk, sans-serif', color: 'var(--sys-on-surface)', background: 'var(--sys-surface-container)', border: '1px solid rgba(139,92,246,0.2)' }}
            >
              {new Date().toLocaleDateString('en-GB').split('/').reverse().join('.')} / TRANSMISSION LOG
            </span>
          </div>

          {currentMessages.length === 0 && (
            <div className="flex flex-col items-center justify-center h-48 gap-4">
              <div
                className="w-16 h-16 rounded-2xl flex items-center justify-center text-3xl"
                style={{ background: 'rgba(124,58,237,0.15)', border: '1px solid rgba(124,58,237,0.3)' }}
              >
                🚀
              </div>
              <div className="text-center">
                <p className="font-semibold text-sm tracking-wide" style={{ color: 'var(--sys-on-surface)', fontFamily: 'Space Grotesk, sans-serif' }}>
                  COSMICX EDITORIAL INTERFACE READY
                </p>
                <p className="text-xs mt-1" style={{ color: 'var(--sys-on-surface-variant)' }}>
                  {currentChatId ? 'Ask anything to begin the transmission.' : 'Start a new chat or select an archive.'}
                </p>
              </div>
            </div>
          )}

          {currentMessages.map((msg) =>
            msg.role === 'user' ? (
              <UserMessage
                key={msg.id}
                content={msg.content}
                username={user?.name?.toUpperCase() || 'IDENTITY_VERIFIED'}
              />
            ) : (
              <AiMessage key={msg.id} content={msg.content} />
            )
          )}

          {isChatLoading && <ProcessingIndicator />}

          <div ref={messagesEndRef} />
        </div>

        {/* Input area */}
        <div className="flex-shrink-0 px-4 md:px-8 pb-4 pt-3 hide-on-print" style={{ borderTop: '1px solid rgba(139,92,246,0.08)' }}>
          <div
            className="flex items-end gap-3 px-4 py-3 rounded-2xl"
            style={{
              background: 'var(--sys-surface-container)',
              border: '1.5px solid rgba(139,92,246,0.2)',
              boxShadow: '0 0 24px rgba(124,58,237,0.06)',
              transition: 'border-color .2s, box-shadow .2s',
            }}
            onFocusCapture={e => { e.currentTarget.style.borderColor = 'rgba(124,58,237,0.5)'; e.currentTarget.style.boxShadow = '0 0 24px rgba(124,58,237,0.15)' }}
            onBlurCapture={e => { e.currentTarget.style.borderColor = 'rgba(139,92,246,0.2)'; e.currentTarget.style.boxShadow = '0 0 24px rgba(124,58,237,0.06)' }}
          >
            <button
              className="flex-shrink-0 mb-0.5 transition-colors"
              style={{ color: 'var(--sys-on-surface-variant)' }}
              onMouseEnter={e => e.currentTarget.style.color = '#a78bfa'}
              onMouseLeave={e => e.currentTarget.style.color = 'var(--sys-on-surface-variant)'}
            >
              <svg viewBox="0 0 24 24" fill="none" className="w-5 h-5" stroke="currentColor" strokeWidth={2}>
                <path d="M21.44 11.05l-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 0 1-2.83-2.83l8.49-8.48" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>

            <textarea
              ref={textareaRef}
              rows={1}
              value={inputValue}
              onChange={e => { setInputValue(e.target.value); autoResize() }}
              onKeyDown={handleKeyDown}
              placeholder="Ask anything..."
              className="flex-1 bg-transparent outline-none resize-none text-sm leading-relaxed"
              style={{ color: 'var(--sys-on-surface)', fontFamily: 'Inter, sans-serif', maxHeight: '120px', overflowY: 'auto' }}
            />

            <button
              onClick={handleSend}
              disabled={!inputValue.trim()}
              className="flex-shrink-0 w-9 h-9 rounded-full flex items-center justify-center transition-all duration-200 mb-0.5"
              style={{
                background: inputValue.trim() ? 'linear-gradient(135deg,#7c3aed,#6d28d9)' : 'rgba(124,58,237,0.2)',
                boxShadow: inputValue.trim() ? '0 0 16px rgba(124,58,237,0.5)' : 'none',
                cursor: inputValue.trim() ? 'pointer' : 'not-allowed',
              }}
            >
              <svg viewBox="0 0 24 24" fill="none" className="w-4 h-4" stroke="white" strokeWidth={2.5}>
                <path d="M22 2L11 13M22 2L15 22l-4-9-9-4 20-7z" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
          </div>

          <p
            className="text-center mt-2 text-[9px] tracking-widest"
            style={{ color: 'var(--sys-on-surface-variant)', fontFamily: 'Space Grotesk, sans-serif', opacity: 0.6 }}
          >
            COSMICX INTELLIGENCE AGENCY // PROTOCOL ALPHA-01 // SECURE CONNECTION VERIFIED
          </p>
        </div>
      </div>
    </div>
  )
}

export default Dashboard