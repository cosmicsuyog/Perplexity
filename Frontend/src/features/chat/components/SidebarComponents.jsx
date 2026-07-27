import { useState, useRef, useEffect } from "react";
import Markdown from "react-markdown";
import { CHAT_ICONS } from "./icons";
import remarkGfm from "remark-gfm";
import { markdownComponents } from "./MarkdownComponents";

export const SidebarChatItem = ({
  chat,
  index,
  isActive,
  onClick,
  onRename,
  onTogglePin,
  onDelete,
}) => {
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [draftTitle, setDraftTitle] = useState(chat.title || "");
  const dropdownRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setDropdownOpen(false);
      }
    };

    if (dropdownOpen)
      document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [dropdownOpen]);

  useEffect(() => {
    setDraftTitle(chat.title || "");
  }, [chat.title]);

  useEffect(() => {
    if (isEditing) {
      inputRef.current?.focus();
      inputRef.current?.select();
    }
  }, [isEditing]);

  const startRename = () => {
    setDraftTitle(chat.title || "");
    setIsEditing(true);
  };

  const finishRename = () => {
    const nextTitle = draftTitle.trim();
    setIsEditing(false);
    if (nextTitle && nextTitle !== chat.title) {
      onRename?.(nextTitle);
    }
  };

  const cancelRename = () => {
    setDraftTitle(chat.title || "");
    setIsEditing(false);
  };

  return (
    <div className="relative group w-full">
      <button
        onClick={onClick}
        className="w-full flex items-center gap-2.5 px-3 py-2.5 text-left transition-colors duration-200"
        style={{
          background: isActive ? "rgba(240, 240, 250, 0.1)" : "transparent",
          border: `1px solid ${
            isActive ? "rgba(240, 240, 250, 0.35)" : "transparent"
          }`,
          borderRadius: "4px",
        }}
      >
        <span
          className="flex-shrink-0 w-7 h-7 flex items-center justify-center"
          style={{
            background: isActive ? "rgba(240, 240, 250, 0.12)" : "transparent",
            color: isActive
              ? "var(--sys-on-surface)"
              : "var(--sys-on-surface-variant)",
            border: "1px solid rgba(240, 240, 250, 0.18)",
            borderRadius: "4px",
          }}
        >
          {CHAT_ICONS[index % CHAT_ICONS.length]}
        </span>
        {isEditing ? (
          <input
            ref={inputRef}
            value={draftTitle}
            onChange={(event) => setDraftTitle(event.target.value)}
            onBlur={finishRename}
            onClick={(event) => event.stopPropagation()}
            onKeyDown={(event) => {
              if (event.key === "Enter") finishRename();
              if (event.key === "Escape") cancelRename();
            }}
            className="flex-1 min-w-0 h-8 px-2.5 py-1.5 rounded-[4px] border border-white/10 bg-[rgba(240,240,250,0.06)] outline-none text-xs font-medium tracking-[0.12em]"
            style={{ color: "var(--sys-on-surface)" }}
          />
        ) : (
          <span
            className="text-xs font-medium truncate flex-1 min-w-0 pr-6 tracking-[0.12em] flex items-center gap-1.5"
            style={{
              color: isActive
                ? "var(--sys-on-surface)"
                : "var(--sys-on-surface-variant)",
            }}
          >
            {chat.pinned && (
              <span
                className="material-symbols-outlined flex-shrink-0"
                style={{ fontSize: "14px" }}
              >
                push_pin
              </span>
            )}
            <span className="truncate">
              <Markdown
                components={markdownComponents}
                remarkPlugins={[remarkGfm]}
              >
                {chat.title}
              </Markdown>
            </span>
          </span>
        )}
      </button>

      <div
        className={`absolute right-2 top-1/2 -translate-y-1/2 flex items-center justify-center transition-opacity duration-200 ${
          dropdownOpen ? "opacity-100" : "opacity-0 group-hover:opacity-100"
        }`}
      >
        <button
          onClick={(e) => {
            e.stopPropagation();
            setDropdownOpen(!dropdownOpen);
          }}
          className="p-1 transition-colors"
          style={{
            color: "var(--sys-on-surface-variant)",
            borderRadius: "4px",
          }}
          onMouseEnter={(e) =>
            (e.currentTarget.style.color = "var(--sys-on-surface)")
          }
          onMouseLeave={(e) =>
            (e.currentTarget.style.color = "var(--sys-on-surface-variant)")
          }
        >
          <span
            className="material-symbols-outlined"
            style={{ fontSize: "18px" }}
          >
            more_horiz
          </span>
        </button>
      </div>

      {dropdownOpen && (
        <div
          ref={dropdownRef}
          className="absolute z-50 right-2 w-40 overflow-hidden"
          style={{
            background: "rgba(0, 0, 0, 0.88)",
            border: "1px solid rgba(240, 240, 250, 0.24)",
            top: "80%",
            borderRadius: "4px",
            backdropFilter: "blur(16px)",
          }}
        >
          <div className="py-1.5 flex flex-col">
            {[
              { label: "Rename", icon: "edit", action: startRename },
              {
                label: chat.pinned ? "Unpin chat" : "Pin chat",
                icon: "push_pin",
                action: onTogglePin,
              },
              { label: "Delete", icon: "delete", action: onDelete },
            ].map((item) => (
              <button
                key={item.label}
                className="flex items-center gap-3 px-3 py-2 text-xs text-left transition-colors tracking-[0.14em]"
                style={{ color: "var(--sys-on-surface)" }}
                onMouseEnter={(e) =>
                  (e.currentTarget.style.background =
                    "rgba(240, 240, 250, 0.1)")
                }
                onMouseLeave={(e) =>
                  (e.currentTarget.style.background = "transparent")
                }
                onClick={(e) => {
                  e.stopPropagation();
                  setDropdownOpen(false);
                  item.action?.();
                }}
              >
                <span
                  className="material-symbols-outlined"
                  style={{ fontSize: "16px" }}
                >
                  {item.icon}
                </span>
                {item.label}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export const SidebarContent = ({
  chat,
  chatList,
  searchQuery,
  currentChatId,
  handleSelectChat,
  isDark,
  setIsDark,
  setSidebarOpen,
  setMobileMenuOpen,
  displayInitial,
  displayName,
  handleLogout,
  onNotify,
}) => {
  const sortedChatList = [...chatList].sort((a, b) => {
    if (Boolean(a.pinned) !== Boolean(b.pinned)) return a.pinned ? -1 : 1;
    return new Date(b.lastUpdated || 0) - new Date(a.lastUpdated || 0);
  });

  const handleRename = (item, nextTitle) => {
    chat.handleRenameChat?.(item.id, nextTitle);
  };

  const handleTogglePin = (item) => {
    chat.handleTogglePinChat?.(item.id, !item.pinned);
    onNotify?.(item.pinned ? "CHAT UNPINNED" : "CHAT PINNED");
  };

  const handleDelete = (item) => {
    const confirmed = window.confirm(`Delete "${item.title || "this chat"}"?`);
    if (!confirmed) return;
    chat.handleDeleteChat?.(item.id);
    onNotify?.("CHAT DELETED SUCCESSFULLY");
  };

  return (
    <div className="flex flex-col h-full">
      <div className="px-5 pt-5 pb-4">
        <h1
          className="text-4xl font-bebas tracking-[0.05em] leading-none"
          style={{ color: "var(--sys-on-surface)" }}
        >
          COSMICX AI
        </h1>
        <p className="ops-label mt-2">AI PROTOCOL V.2</p>
      </div>

      <div className="px-4 mb-5">
        <button
          onClick={() => chat.handleNewChat?.()}
          className="w-full flex items-center justify-center gap-2 py-3 text-sm font-semibold tracking-[0.18em] ops-ghost"
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            className="w-4 h-4"
            stroke="currentColor"
            strokeWidth={2.5}
          >
            <path d="M12 5v14M5 12h14" strokeLinecap="round" />
          </svg>
          NEW CHAT
        </button>
      </div>

      <div className="px-4 flex-1 overflow-y-auto min-h-0">
        <p className="ops-label mb-2 px-1">RECENT ARCHIVES</p>
        <div className="flex flex-col gap-1">
          {sortedChatList.length === 0 && (
            <p className="ops-body px-1 py-2">
              {searchQuery?.trim()
                ? `No archives match "${searchQuery.trim()}".`
                : "No archives yet. Start a new conversation."}
            </p>
          )}
          {sortedChatList.map((c, i) => (
            <SidebarChatItem
              key={c.id}
              chat={c}
              index={i}
              isActive={c.id === currentChatId}
              onClick={() => handleSelectChat(c.id)}
              onRename={(nextTitle) => handleRename(c, nextTitle)}
              onTogglePin={() => handleTogglePin(c)}
              onDelete={() => handleDelete(c)}
            />
          ))}
        </div>
      </div>

      <div className="px-4 pt-3 pb-2 space-y-1">
        <button
          onClick={() => {
            setSidebarOpen(false);
            setMobileMenuOpen(false);
          }}
          className="w-full flex items-center gap-2.5 px-3 py-2.5 text-left transition-colors duration-200"
          style={{
            color: "var(--sys-on-surface-variant)",
            borderRadius: "4px",
          }}
          onMouseEnter={(e) =>
            (e.currentTarget.style.background = "rgba(240, 240, 250, 0.08)")
          }
          onMouseLeave={(e) =>
            (e.currentTarget.style.background = "transparent")
          }
        >
          <span className="w-5 h-5 flex items-center justify-center opacity-70">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              className="w-4 h-4"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path
                d="M11 19l-7-7 7-7M19 19l-7-7 7-7"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </span>
          <span className="text-xs font-semibold tracking-[0.18em]">
            CLOSE SIDEBAR
          </span>
        </button>
        <button
          onClick={() => handleLogout()}
          className="w-full flex items-center gap-2.5 px-3 py-2.5 text-left transition-colors duration-200"
          style={{
            color: "var(--sys-on-surface-variant)",
            borderRadius: "4px",
          }}
          onMouseEnter={(e) =>
            (e.currentTarget.style.background = "rgba(240, 240, 250, 0.08)")
          }
          onMouseLeave={(e) =>
            (e.currentTarget.style.background = "transparent")
          }
        >
          <span className="w-5 h-5 flex items-center justify-center opacity-80">
            <span
              className="material-symbols-outlined"
              style={{ fontSize: "18px" }}
            >
              logout
            </span>
          </span>
          <span className="text-xs font-semibold tracking-[0.18em]">
            SIGN OUT
          </span>
        </button>
      </div>

      <div
        className="mx-4 mb-4 mt-1 flex items-center gap-3 px-3 py-3"
        style={{
          background: "rgba(240, 240, 250, 0.08)",
          border: "1px solid rgba(240, 240, 250, 0.18)",
          borderRadius: "4px",
        }}
      >
        <div
          className="w-9 h-9 flex items-center justify-center text-sm font-bold flex-shrink-0 ops-ghost"
          style={{ borderRadius: "4px" }}
        >
          {displayInitial}
        </div>
        <div className="min-w-0">
          <p
            className="text-xs font-semibold truncate tracking-[0.16em]"
            style={{ color: "var(--sys-on-surface)" }}
          >
            {displayName}
          </p>
          <div className="flex items-center gap-1 mt-0.5">
            <span
              className="w-1.5 h-1.5 rounded-full inline-block"
              style={{ background: "#f0f0fa" }}
            />
            <span
              className="text-[10px] tracking-[0.18em]"
              style={{ color: "var(--sys-on-surface-variant)" }}
            >
              SESSION ACTIVE
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
