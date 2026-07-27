import { useState, useRef, useEffect } from "react";
import { useSelector } from "react-redux";
import { useChat } from "../hooks/useChat";
import { useAuth } from "../../auth/hook/useAuth";
import {
  AiMessage,
  UserMessage,
  ProcessingIndicator,
} from "../components/MessageComponents";
import { SidebarContent } from "../components/SidebarComponents";

const Dashboard = () => {
  const chat = useChat();
  const { handleLogout } = useAuth();
  const chats = useSelector((state) => state.chat.chats);
  const currentChatId = useSelector((state) => state.chat.currentChatId);
  const isChatLoading = useSelector((state) => state.chat.isLoading);
  const { user } = useSelector((s) => s.auth);

  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isDark, setIsDark] = useState(true);
  const [inputValue, setInputValue] = useState("");
  const [uploadStatus, setUploadStatus] = useState("");
  const [attachedDocument, setAttachedDocument] = useState(null);
  const [uploadProgress, setUploadProgress] = useState(null);
  const [toast, setToast] = useState("");
  const [searchQuery, setSearchQuery] = useState("");

  const messagesEndRef = useRef(null);
  const textareaRef = useRef(null);
  const fileInputRef = useRef(null);
  const uploadAbortRef = useRef(null);

  const showToast = (message) => {
    setToast(message);
    window.clearTimeout(showToast.timer);
    showToast.timer = window.setTimeout(() => setToast(""), 2400);
  };

  useEffect(() => {
    chat.initializeSocketConnection();
    chat.handleGetChats();
  }, []);

  useEffect(() => {
    document.documentElement.classList.add("dark");
  }, [isDark]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chats, currentChatId]);

  const autoResize = () => {
    const t = textareaRef.current;
    if (!t) return;
    t.style.height = "auto";
    t.style.height = Math.min(t.scrollHeight, 120) + "px";
  };

  const handleSend = () => {
    const trimmed = inputValue.trim();
    if (!trimmed) return;
    if (attachedDocument?.documentId && currentChatId) {
      chat.handleAskDocumentQuestion({
        documentId: attachedDocument.documentId,
        question: trimmed,
        chatId: currentChatId,
      });
    } else {
      chat.handleSendMessage({ message: trimmed, chatId: currentChatId });
    }
    setInputValue("");
    if (textareaRef.current) textareaRef.current.style.height = "auto";
  };

  const handleUpload = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (file.type !== "application/pdf") {
      setUploadStatus("Please select a PDF file.");
      event.target.value = "";
      return;
    }

    const formData = new FormData();
    formData.append("pdf", file);

    const abortController = new AbortController();
    uploadAbortRef.current = abortController;

    setUploadProgress({ name: file.name, percent: 0, phase: "uploading" });

    try {
      const result = await chat.handleUploadPdf(formData, {
        signal: abortController.signal,
        onUploadProgress: (progressEvent) => {
          if (!progressEvent.total) return;
          const percent = Math.round(
            (progressEvent.loaded / progressEvent.total) * 100,
          );
          setUploadProgress((prev) =>
            prev
              ? {
                  ...prev,
                  percent,
                  phase: percent >= 100 ? "processing" : "uploading",
                }
              : prev,
          );
        },
      });
      setAttachedDocument({
        documentId: result.documentId,
        name: file.name,
        chunks: result.totalChunks ?? 0,
        pages: result.pages ?? 0,
        usedOcr: Boolean(result.usedOcr),
      });
      setUploadStatus("");
      showToast(`PDF UPLOADED: ${file.name}`);
    } catch (error) {
      if (error?.code !== "ERR_CANCELED") {
        const message = error?.response?.data?.message || "Upload failed.";
        setUploadStatus(message);
        showToast(message.toUpperCase());
      }
    } finally {
      setUploadProgress(null);
      uploadAbortRef.current = null;
      event.target.value = "";
    }
  };

  const handleCancelUpload = () => {
    uploadAbortRef.current?.abort();
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleSelectChat = (chatId) => {
    chat.handleOpenChat(chatId, chats);
    setMobileMenuOpen(false);
  };

  const chatList = Object.values(chats);
  const filteredChatList = searchQuery.trim()
    ? chatList.filter((c) =>
        (c.title || "")
          .toLowerCase()
          .includes(searchQuery.trim().toLowerCase()),
      )
    : chatList;
  const currentMessages = currentChatId
    ? chats[currentChatId]?.messages || []
    : [];
  const displayName = user?.name || user?.username || "creative director";
  const displayInitial = displayName.charAt(0).toUpperCase();

  return (
    <div
      className="flex h-screen overflow-hidden ops-visual print-expand"
      style={{ background: "var(--sys-background)" }}
    >
      <aside
        className="hidden md:flex flex-col flex-shrink-0 transition-all duration-300 overflow-hidden hide-on-print"
        style={{
          width: sidebarOpen ? "300px" : "0px",
          minWidth: sidebarOpen ? "300px" : "0px",
          background: "rgba(0, 0, 0, 0.68)",
          borderRight: sidebarOpen
            ? "1px solid rgba(240, 240, 250, 0.18)"
            : "none",
          backdropFilter: "blur(16px)",
        }}
      >
        {sidebarOpen && (
          <SidebarContent
            chat={chat}
            chatList={filteredChatList}
            searchQuery={searchQuery}
            currentChatId={currentChatId}
            handleSelectChat={handleSelectChat}
            isDark={isDark}
            setIsDark={setIsDark}
            setSidebarOpen={setSidebarOpen}
            setMobileMenuOpen={setMobileMenuOpen}
            displayInitial={displayInitial}
            displayName={displayName}
            handleLogout={handleLogout}
            onNotify={showToast}
          />
        )}
      </aside>

      {mobileMenuOpen && (
        <div className="md:hidden fixed inset-0 z-50 flex hide-on-print">
          <div
            className="absolute inset-0"
            style={{
              background: "rgba(0,0,0,0.72)",
              backdropFilter: "blur(16px)",
            }}
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside
            className="relative z-10 flex flex-col flex-shrink-0"
            style={{
              width: "280px",
              background: "rgba(0, 0, 0, 0.88)",
              borderRight: "1px solid rgba(240, 240, 250, 0.18)",
            }}
          >
            <SidebarContent
              chat={chat}
              chatList={filteredChatList}
              searchQuery={searchQuery}
              currentChatId={currentChatId}
              handleSelectChat={handleSelectChat}
              isDark={isDark}
              setIsDark={setIsDark}
              setSidebarOpen={setSidebarOpen}
              setMobileMenuOpen={setMobileMenuOpen}
              displayInitial={displayInitial}
              displayName={displayName}
              handleLogout={handleLogout}
              onNotify={showToast}
            />
          </aside>
        </div>
      )}

      <div className="flex flex-col flex-1 min-w-0 h-full overflow-hidden print-expand">
        <header
          className="flex-shrink-0 flex items-center justify-between px-4 md:px-6 py-3 hide-on-print"
          style={{
            background: "rgba(0, 0, 0, 0.52)",
            borderBottom: "1px solid rgba(240, 240, 250, 0.16)",
            height: "64px",
            backdropFilter: "blur(16px)",
          }}
        >
          <div className="flex items-center gap-3">
            <button
              className="md:hidden p-2 ops-ghost"
              onClick={() => setMobileMenuOpen((m) => !m)}
              aria-label="Open menu"
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                className="w-5 h-5"
                stroke="currentColor"
                strokeWidth={2}
              >
                <path d="M4 6h16M4 12h16M4 18h16" strokeLinecap="round" />
              </svg>
            </button>

            {!sidebarOpen && (
              <button
                className="hidden md:flex p-2 ops-ghost"
                onClick={() => setSidebarOpen(true)}
                aria-label="Open sidebar"
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  className="w-5 h-5"
                  stroke="currentColor"
                  strokeWidth={2}
                >
                  <path
                    d="M13 5l7 7-7 7M5 5l7 7-7 7"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </button>
            )}

            <div>
              <span
                className="font-bebas text-4xl tracking-[0.05em] leading-none"
                style={{ color: "var(--sys-on-surface)" }}
              >
                COSMICX AI
              </span>
              <span className="ops-label ml-3 hidden sm:inline">
                TRANSMISSION ACTIVE
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => window.print()}
              className="hidden sm:flex items-center justify-center w-10 h-10 ops-ghost"
              title="Save Chat as PDF"
            >
              <span
                className="material-symbols-outlined"
                style={{ fontSize: "18px" }}
              >
                picture_as_pdf
              </span>
            </button>
            <div
              className="hidden sm:flex items-center gap-2 px-4 py-2 ops-ghost"
              style={{ minWidth: "220px" }}
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                className="w-3.5 h-3.5 flex-shrink-0"
                stroke="currentColor"
                strokeWidth={2}
              >
                <circle cx="11" cy="11" r="8" />
                <path d="m21 21-4.35-4.35" strokeLinecap="round" />
              </svg>
              <input
                placeholder="SEARCH ARCHIVE..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="bg-transparent text-xs outline-none w-full"
                style={{ color: "var(--sys-on-surface)" }}
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  aria-label="Clear search"
                  className="flex-shrink-0"
                  style={{ color: "var(--sys-on-surface-variant)" }}
                >
                  <span
                    className="material-symbols-outlined"
                    style={{ fontSize: "14px" }}
                  >
                    close
                  </span>
                </button>
              )}
            </div>
            <button
              className="w-9 h-9 flex items-center justify-center text-sm font-bold flex-shrink-0 ops-ghost"
              style={{ borderRadius: "4px" }}
            >
              {displayInitial}
            </button>
          </div>
        </header>

        <div
          className="flex-1 overflow-y-auto px-4 md:px-8 py-6 space-y-6 print-expand"
          style={{ scrollBehavior: "smooth" }}
        >
          <div className="flex justify-center">
            <span
              className="ops-label px-4 py-1.5"
              style={{
                border: "1px solid rgba(240, 240, 250, 0.18)",
                borderRadius: "4px",
                background: "rgba(0, 0, 0, 0.4)",
              }}
            >
              {new Date()
                .toLocaleDateString("en-GB")
                .split("/")
                .reverse()
                .join(".")}{" "}
              / TRANSMISSION LOG
            </span>
          </div>

          {currentMessages.length === 0 && (
            <div className="flex flex-col items-start justify-center min-h-[45vh] gap-5 max-w-4xl">
              <span className="ops-label">MISSION STATE: STANDBY</span>
              <h2
                className="font-bebas text-[clamp(52px,8vw,108px)] leading-[0.95] tracking-[0.05em]"
                style={{ color: "var(--sys-on-surface)" }}
              >
                COSMICX INTERFACE READY
              </h2>
              <p className="ops-body max-w-2xl">
                {currentChatId
                  ? "Ask anything to begin the transmission."
                  : "Start a new chat or select an archive."}
              </p>
            </div>
          )}

          {currentMessages.map((msg, index) =>
            msg.role === "user" ? (
              <UserMessage
                key={msg.id || `user-${index}-${msg.content}`}
                content={msg.content}
                username={user?.name?.toUpperCase() || "IDENTITY_VERIFIED"}
              />
            ) : (
              <AiMessage
                key={msg.id || `ai-${index}-${msg.content}`}
                content={msg.content}
              />
            ),
          )}

          {isChatLoading && <ProcessingIndicator />}

          <div ref={messagesEndRef} />
        </div>

        <div
          className="flex-shrink-0 px-4 md:px-8 pb-4 pt-3 hide-on-print"
          style={{
            borderTop: "1px solid rgba(240, 240, 250, 0.12)",
            background: "rgba(0, 0, 0, 0.42)",
            backdropFilter: "blur(16px)",
          }}
        >
          {uploadProgress && (
            <div
              className="mb-3 px-4 py-3"
              style={{
                background: "rgba(240, 240, 250, 0.08)",
                border: "1px solid rgba(240, 240, 250, 0.24)",
                borderRadius: "4px",
              }}
            >
              <div className="flex items-center justify-between gap-3">
                <div className="flex min-w-0 items-center gap-3">
                  <span
                    className="material-symbols-outlined"
                    style={{ fontSize: "20px" }}
                  >
                    picture_as_pdf
                  </span>
                  <div className="min-w-0">
                    <p
                      className="text-xs font-semibold tracking-[0.16em] truncate"
                      style={{ color: "var(--sys-on-surface)" }}
                    >
                      {uploadProgress.name}
                    </p>
                    <p className="ops-label mt-1">
                      {uploadProgress.phase === "uploading"
                        ? `UPLOADING... ${uploadProgress.percent}%`
                        : "PROCESSING DOCUMENT..."}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  className="ops-ghost w-8 h-8 flex items-center justify-center flex-shrink-0"
                  onClick={handleCancelUpload}
                  aria-label="Cancel upload"
                >
                  <span
                    className="material-symbols-outlined"
                    style={{ fontSize: "16px" }}
                  >
                    close
                  </span>
                </button>
              </div>
              <div
                className="mt-2 h-1 w-full overflow-hidden rounded-full"
                style={{ background: "rgba(240, 240, 250, 0.15)" }}
              >
                {uploadProgress.phase === "uploading" ? (
                  <div
                    className="h-full rounded-full transition-all duration-200"
                    style={{
                      width: `${uploadProgress.percent}%`,
                      background: "var(--sys-primary)",
                    }}
                  />
                ) : (
                  <div
                    className="h-full w-1/3 rounded-full"
                    style={{
                      background: "var(--sys-primary)",
                      animation:
                        "upload-indeterminate 1.2s ease-in-out infinite",
                    }}
                  />
                )}
              </div>
            </div>
          )}

          {attachedDocument && (
            <div
              className="mb-3 flex items-center justify-between gap-3 px-4 py-3"
              style={{
                background: "rgba(240, 240, 250, 0.08)",
                border: "1px solid rgba(240, 240, 250, 0.24)",
                borderRadius: "4px",
              }}
            >
              <div className="flex min-w-0 items-center gap-3">
                <span
                  className="material-symbols-outlined"
                  style={{ fontSize: "20px" }}
                >
                  picture_as_pdf
                </span>
                <div className="min-w-0">
                  <p
                    className="text-xs font-semibold tracking-[0.16em] truncate"
                    style={{ color: "var(--sys-on-surface)" }}
                  >
                    {attachedDocument.name}
                  </p>
                  <p className="ops-label mt-1">
                    {attachedDocument.pages} PAGES / {attachedDocument.chunks}{" "}
                    CHUNKS / RAG READY
                    {attachedDocument.usedOcr ? " / OCR" : ""}
                  </p>
                </div>
              </div>
              <button
                type="button"
                className="ops-ghost w-8 h-8 flex items-center justify-center"
                onClick={() => setAttachedDocument(null)}
                aria-label="Remove attached document"
              >
                <span
                  className="material-symbols-outlined"
                  style={{ fontSize: "16px" }}
                >
                  close
                </span>
              </button>
            </div>
          )}
          <div
            className="flex items-end gap-3 px-4 py-3"
            style={{
              background: "rgba(240, 240, 250, 0.08)",
              border: "1px solid rgba(240, 240, 250, 0.35)",
              borderRadius: "4px",
              transition: "border-color .2s, background .2s",
            }}
            onFocusCapture={(e) => {
              e.currentTarget.style.borderColor = "rgba(240, 240, 250, 0.6)";
              e.currentTarget.style.background = "rgba(240, 240, 250, 0.12)";
            }}
            onBlurCapture={(e) => {
              e.currentTarget.style.borderColor = "rgba(240, 240, 250, 0.35)";
              e.currentTarget.style.background = "rgba(240, 240, 250, 0.08)";
            }}
          >
            <button
              type="button"
              className="flex-shrink-0 mb-0.5 transition-colors"
              style={{ color: "var(--sys-on-surface-variant)" }}
              aria-label="Attach file"
              onClick={() => fileInputRef.current?.click()}
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                className="w-5 h-5"
                stroke="currentColor"
                strokeWidth={2}
              >
                <path
                  d="M21.44 11.05l-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 0 1-2.83-2.83l8.49-8.48"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/pdf"
              className="hidden"
              onChange={handleUpload}
            />

            <textarea
              ref={textareaRef}
              rows={1}
              value={inputValue}
              onChange={(e) => {
                setInputValue(e.target.value);
                autoResize();
              }}
              onKeyDown={handleKeyDown}
              placeholder="ASK ANYTHING..."
              className="flex-1 bg-transparent outline-none resize-none text-sm leading-relaxed"
              style={{
                color: "var(--sys-on-surface)",
                maxHeight: "120px",
                overflowY: "auto",
              }}
            />

            <button
              onClick={handleSend}
              disabled={!inputValue.trim()}
              className="flex-shrink-0 w-10 h-10 flex items-center justify-center transition-all duration-200 mb-0.5 ops-ghost"
              style={{
                opacity: inputValue.trim() ? 1 : 0.45,
                cursor: inputValue.trim() ? "pointer" : "not-allowed",
              }}
              aria-label="Send message"
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                className="w-4 h-4"
                stroke="currentColor"
                strokeWidth={2.5}
              >
                <path
                  d="M22 2L11 13M22 2L15 22l-4-9-9-4 20-7z"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>
          </div>

          {uploadStatus && (
            <p
              className="mt-2 text-xs"
              style={{ color: "var(--sys-on-surface-variant)" }}
            >
              {uploadStatus}
            </p>
          )}
          <p className="text-center mt-2 ops-label">
            COSMICX INTELLIGENCE AGENCY // PROTOCOL ALPHA-01 // SECURE
            CONNECTION VERIFIED
          </p>
        </div>
      </div>
      {toast && (
        <div
          className="fixed right-5 bottom-5 z-[80] px-4 py-3 ops-ghost text-xs font-semibold tracking-[0.18em]"
          style={{
            background: "rgba(0, 0, 0, 0.86)",
            backdropFilter: "blur(16px)",
          }}
        >
          {toast}
        </div>
      )}
    </div>
  );
};

export default Dashboard;
