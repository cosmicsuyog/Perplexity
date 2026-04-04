import React, { useState, useRef, useEffect } from 'react';
import Markdown from 'react-markdown';
import { CHAT_ICONS } from './icons'
import remarkGfm from 'remark-gfm';
import { markdownComponents } from './MarkdownComponents';  

export const SidebarChatItem = ({ chat, index, isActive, onClick }) => {
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setDropdownOpen(false);
      }
    };
    if (dropdownOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [dropdownOpen]);

  return (
    <div className="relative group w-full">
      <button
        onClick={onClick}
        className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-left transition-all duration-200"
        style={{
          background: isActive ? 'rgba(124,58,237,0.15)' : 'transparent',
          borderLeft: isActive ? '2px solid #7c3aed' : '2px solid transparent',
        }}
      >
        <span
          className="flex-shrink-0 w-7 h-7 rounded-lg flex items-center justify-center"
          style={{
            background: isActive ? 'rgba(124,58,237,0.25)' : 'rgba(139,92,246,0.1)',
            color: isActive ? '#a78bfa' : 'var(--sys-on-surface-variant)',
            transition: 'all .2s',
          }}
        >
          {CHAT_ICONS[index % CHAT_ICONS.length]}
        </span>
        <span
          className="text-xs font-medium truncate flex-1 min-w-0 pr-6"
          style={{
            color: isActive ? 'var(--sys-on-surface)' : 'var(--sys-on-surface-variant)',
            fontFamily: 'Inter, sans-serif',
          }}
        >
          <Markdown 
            components={markdownComponents}
            remarkPlugins={[remarkGfm]}
          >{chat.title}</Markdown>
        </span>
      </button>

      {/* 3-dot Button - Visible on hover or when dropdown is open */}
      <div className={`absolute right-2 top-1/2 -translate-y-1/2 flex items-center justify-center transition-opacity duration-200 ${dropdownOpen ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'}`}>
        <button
          onClick={(e) => { e.stopPropagation(); setDropdownOpen(!dropdownOpen); }}
          className="p-1 rounded-md transition-colors"
          style={{ color: 'var(--sys-on-surface-variant)' }}
          onMouseEnter={(e) => e.currentTarget.style.color = 'var(--sys-on-surface)'}
          onMouseLeave={(e) => e.currentTarget.style.color = 'var(--sys-on-surface-variant)'}
        >
          <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>more_horiz</span>
        </button>
      </div>

      {/* Dropdown Menu */}
      {dropdownOpen && (
        <div 
          ref={dropdownRef}
          className="absolute z-50 right-2 w-36 rounded-xl shadow-lg border overflow-hidden"
          style={{ 
            background: 'var(--sys-surface)', 
            borderColor: 'rgba(139,92,246,0.15)',
            top: '80%',
            boxShadow: '0 8px 32px rgba(0,0,0,0.5)'
          }}
        >
          <div className="py-1.5 flex flex-col">
            <button 
              className="flex items-center gap-3 px-3 py-2 text-xs text-left transition-colors"
              style={{ color: 'var(--sys-on-surface)', fontFamily: 'Inter, sans-serif' }}
              onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(124,58,237,0.1)'}
              onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
              onClick={(e) => { e.stopPropagation(); setDropdownOpen(false); /* Add Rename Logic */ }}
            >
              <span className="material-symbols-outlined" style={{ fontSize: '16px' }}>edit</span>
              Rename
            </button>
            <button 
              className="flex items-center gap-3 px-3 py-2 text-xs text-left transition-colors"
              style={{ color: 'var(--sys-on-surface)', fontFamily: 'Inter, sans-serif' }}
              onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(124,58,237,0.1)'}
              onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
              onClick={(e) => { e.stopPropagation(); setDropdownOpen(false); /* Add Pin Logic */ }}
            >
              <span className="material-symbols-outlined" style={{ fontSize: '16px' }}>push_pin</span>
              Pin chat
            </button>
            <div className="h-px w-full my-1" style={{ background: 'rgba(139,92,246,0.15)' }}></div>
            <button 
              className="flex items-center gap-3 px-3 py-2 text-xs text-left transition-colors text-red-500"
              style={{ fontFamily: 'Inter, sans-serif' }}
              onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(239,68,68,0.1)'}
              onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
              onClick={(e) => { e.stopPropagation(); setDropdownOpen(false); /* Add Delete Logic */ }}
            >
              <span className="material-symbols-outlined" style={{ fontSize: '16px' }}>delete</span>
              Delete
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

export const SidebarContent = ({
  chat,
  chatList,
  currentChatId,
  handleSelectChat,
  isDark,
  setIsDark,
  setSidebarOpen,
  setMobileMenuOpen,
  displayInitial,
  displayName,
  handleLogout,
}) => (
  <div className="flex flex-col h-full" style={{ fontFamily: 'Inter, sans-serif' }}>
    <div className="px-5 pt-5 pb-4">
      <h1 className="text-xl font-black tracking-tight" style={{ fontFamily: 'Space Grotesk, sans-serif', color: 'var(--sys-on-surface)' }}>
        COSMICX AI
      </h1>
      <div className="flex items-center gap-2 mt-1">
        <span
          className="text-[10px] font-bold tracking-widest px-2 py-0.5 rounded"
          style={{ background: 'rgba(124,58,237,0.2)', border: '1px solid rgba(124,58,237,0.5)', color: '#a78bfa', fontFamily: 'Space Grotesk, sans-serif' }}
        >
          AI PROTOCOL V.2
        </span>
      </div>
      <p className="text-[10px] tracking-widest mt-1.5 font-semibold" style={{ color: 'var(--sys-on-surface-variant)', fontFamily: 'Space Grotesk, sans-serif' }}>
        COSMICX EDITORIAL
      </p>
    </div>

    <div className="px-4 mb-5">
      <button
        onClick={() => chat.handleNewChat?.()}
        className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl font-semibold text-sm transition-all duration-200"
        style={{ border: '1.5px solid rgba(124,58,237,0.6)', color: 'var(--sys-on-surface)', background: 'rgba(124,58,237,0.1)', fontFamily: 'Space Grotesk, sans-serif' }}
        onMouseEnter={e => { e.currentTarget.style.background = 'rgba(124,58,237,0.25)'; e.currentTarget.style.boxShadow = '0 0 16px rgba(124,58,237,0.25)' }}
        onMouseLeave={e => { e.currentTarget.style.background = 'rgba(124,58,237,0.1)'; e.currentTarget.style.boxShadow = 'none' }}
      >
        <svg viewBox="0 0 24 24" fill="none" className="w-4 h-4" stroke="currentColor" strokeWidth={2.5}>
          <path d="M12 5v14M5 12h14" strokeLinecap="round" />
        </svg>
        New Chat
      </button>
    </div>

    <div className="px-4 flex-1 overflow-y-auto min-h-0">
      <p className="text-[9px] font-bold tracking-widest mb-2 px-1" style={{ color: 'var(--sys-on-surface-variant)', fontFamily: 'Space Grotesk, sans-serif' }}>
        RECENT ARCHIVES
      </p>
      <div className="flex flex-col gap-0.5">
        {chatList.length === 0 && (
          <p className="text-xs px-1 py-2" style={{ color: 'var(--sys-on-surface-variant)' }}>
            No archives yet. Start a new conversation.
          </p>
        )}
        {chatList.map((c, i) => (
          <SidebarChatItem
            key={c.id}
            chat={c}
            index={i}
            isActive={c.id === currentChatId}
            onClick={() => handleSelectChat(c.id)}
          />
        ))}
      </div>
    </div>

    <div className="px-4 pt-3 pb-2 space-y-0.5">
      <button
        onClick={() => setIsDark(d => !d)}
        className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-left transition-all duration-200"
        style={{ color: 'var(--sys-on-surface-variant)' }}
        onMouseEnter={e => e.currentTarget.style.background = 'rgba(139,92,246,0.08)'}
        onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
      >
        <span className="w-5 h-5 flex items-center justify-center opacity-70">
          {isDark
            ? <svg viewBox="0 0 24 24" fill="none" className="w-4 h-4" stroke="currentColor" strokeWidth={2}><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" strokeLinecap="round" /></svg>
            : <svg viewBox="0 0 24 24" fill="none" className="w-4 h-4" stroke="currentColor" strokeWidth={2}><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" /></svg>
          }
        </span>
        <span className="text-xs font-semibold tracking-widest" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>THEME SELECTOR</span>
      </button>
      <button
        onClick={() => { setSidebarOpen(false); setMobileMenuOpen(false) }}
        className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-left transition-all duration-200"
        style={{ color: 'var(--sys-on-surface-variant)' }}
        onMouseEnter={e => e.currentTarget.style.background = 'rgba(139,92,246,0.08)'}
        onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
      >
        <span className="w-5 h-5 flex items-center justify-center opacity-70">
          <svg viewBox="0 0 24 24" fill="none" className="w-4 h-4" stroke="currentColor" strokeWidth={2}><path d="M11 19l-7-7 7-7M19 19l-7-7 7-7" strokeLinecap="round" strokeLinejoin="round" /></svg>
        </span>
        <span className="text-xs font-semibold tracking-widest" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>CLOSE SIDEBAR</span>
      </button>

      {/* NEW SIGN OUT BUTTON */}
      <button
        onClick={() => handleLogout()}
        className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-left transition-all duration-200"
        style={{ color: 'var(--sys-on-surface-variant)' }}
        onMouseEnter={e => {
            e.currentTarget.style.background = 'rgba(239,68,68,0.1)';
            e.currentTarget.style.color = '#ef4444'; 
        }}
        onMouseLeave={e => {
            e.currentTarget.style.background = 'transparent';
            e.currentTarget.style.color = 'var(--sys-on-surface-variant)';
        }}
      >
        <span className="w-5 h-5 flex items-center justify-center opacity-80">
          <span className="material-symbols-outlined" style={{ fontSize: '18px' } }>logout</span>
        </span>
        <span className="text-xs font-semibold tracking-widest" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>SIGN OUT</span>
      </button>
    </div>

    <div
      className="mx-4 mb-4 mt-1 flex items-center gap-3 px-3 py-3 rounded-xl"
      style={{ background: 'var(--sys-surface-container)', border: '1px solid rgba(139,92,246,0.12)' }}
    >
      <div
        className="w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0"
        style={{ background: 'linear-gradient(135deg,#7c3aed,#9333ea)', color: '#fff' }}
      >
        {displayInitial}
      </div>
      <div className="min-w-0">
        <p className="text-xs font-semibold truncate" style={{ color: 'var(--sys-on-surface)', fontFamily: 'Space Grotesk, sans-serif' }}>
          {displayName}
        </p>
        <div className="flex items-center gap-1 mt-0.5">
          <span className="w-1.5 h-1.5 rounded-full bg-green-400 inline-block" />
          <span className="text-[10px]" style={{ color: 'var(--sys-on-surface-variant)' }}>session active</span>
        </div>
      </div>
    </div>
  </div>
)
