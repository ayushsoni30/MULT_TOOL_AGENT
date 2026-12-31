import { useCallback, useEffect, useRef, useState } from "react";
import { AlertCircle, ArrowDown, PanelLeft, Plus, X } from "lucide-react";
import ChatInput from "./components/ChatInput";
import EmptyState from "./components/EmptyState";
import MessageItem from "./components/MessageItem";
import Sidebar from "./components/Sidebar";
import "./App.css";

const CHAT_ENDPOINT = "http://127.0.0.1:8000/chat";

function getInitialTheme() {
  try {
    const saved = localStorage.getItem("assistant-theme");
    if (saved === "light" || saved === "dark") return saved;
  } catch {
    // Ignore storage access errors
  }
  return "light";
}

function getInitialSidebarState() {
  if (typeof window === "undefined") return true;
  return window.innerWidth > 768;
}

function App() {
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(getInitialSidebarState);
  const [theme, setTheme] = useState(getInitialTheme);
  const [showScrollBottom, setShowScrollBottom] = useState(false);

  const abortControllerRef = useRef(null);
  const requestIdRef = useRef(0);
  const scrollContainerRef = useRef(null);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);
  const shouldAutoScrollRef = useRef(true);

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    try {
      localStorage.setItem("assistant-theme", theme);
    } catch {
      // Ignore storage access errors
    }
  }, [theme]);

  const scrollToBottom = useCallback((behavior = "auto") => {
    messagesEndRef.current?.scrollIntoView({ behavior, block: "end" });
  }, []);

  useEffect(() => {
    if (shouldAutoScrollRef.current) {
      scrollToBottom("auto");
    }
  }, [messages, loading, scrollToBottom]);

  const handleScroll = () => {
    const el = scrollContainerRef.current;
    if (!el) return;
    const distanceFromBottom = el.scrollHeight - el.scrollTop - el.clientHeight;
    const isNearBottom = distanceFromBottom < 100;
    shouldAutoScrollRef.current = isNearBottom;
    setShowScrollBottom(!isNearBottom && messages.length > 0);
  };

  const stopGeneration = useCallback(() => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
  }, []);

  const submitMessage = useCallback(
    async (rawText) => {
      const userMessage = rawText.trim();
      if (!userMessage || loading) return;

      setError(null);
      shouldAutoScrollRef.current = true;
      setShowScrollBottom(false);

      setMessages((prev) => [
        ...prev,
        { role: "user", content: userMessage },
        { role: "assistant", content: "" },
      ]);

      setMessage("");
      setLoading(true);

      const requestId = ++requestIdRef.current;
      const controller = new AbortController();
      abortControllerRef.current = controller;
      let result = "";

      try {
        const response = await fetch(CHAT_ENDPOINT, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            message: userMessage,
          }),
          signal: controller.signal,
        });

        if (!response.ok) {
          throw new Error(`Request failed with status ${response.status}`);
        }

        if (!response.body) {
          throw new Error("Streaming response body is unavailable.");
        }

        const reader = response.body.getReader();
        const decoder = new TextDecoder();

        while (true) {
          const { done, value } = await reader.read();

          if (done) break;
          if (requestIdRef.current !== requestId) break;

          result += decoder.decode(value, { stream: true });

          setMessages((prev) => [
            ...prev.slice(0, -1),
            { role: "assistant", content: result },
          ]);
        }

        const remaining = decoder.decode();
        if (remaining && requestIdRef.current === requestId) {
          result += remaining;
          setMessages((prev) => [
            ...prev.slice(0, -1),
            { role: "assistant", content: result },
          ]);
        }
      } catch (err) {
        if (requestIdRef.current !== requestId) return;

        if (err.name === "AbortError") {
          if (!result) {
            setMessages((prev) => prev.slice(0, -1));
          }
        } else {
          if (!result) {
            setMessages((prev) => prev.slice(0, -1));
          }
          setError(
            err instanceof Error && err.message
              ? `Could not get a response: ${err.message}. Ensure the backend server is running at ${CHAT_ENDPOINT}.`
              : "An unexpected error occurred while connecting to the assistant."
          );
        }
      } finally {
        if (requestIdRef.current === requestId) {
          abortControllerRef.current = null;
          setLoading(false);
        }
      }
    },
    [loading]
  );

  const sendMessage = async (e) => {
    e.preventDefault();
    await submitMessage(message);
  };

  const handleNewChat = () => {
    requestIdRef.current += 1;
    stopGeneration();
    setMessages([]);
    setMessage("");
    setError(null);
    setLoading(false);
    setShowScrollBottom(false);
    if (window.innerWidth <= 768) {
      setSidebarOpen(false);
    }
    requestAnimationFrame(() => {
      inputRef.current?.focus();
    });
  };

  const firstUserMessage = messages.find((m) => m.role === "user")?.content;
  const sessionTitle = firstUserMessage || "New Conversation";

  return (
    <div className="app-shell">
      <Sidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        onNewChat={handleNewChat}
        sessionTitle={sessionTitle}
        messageCount={messages.length}
        theme={theme}
        onToggleTheme={() => setTheme((t) => (t === "light" ? "dark" : "light"))}
      />

      <main className="main-workspace">
        <header className="topbar">
          <div className="topbar-left">
            {!sidebarOpen && (
              <button
                type="button"
                className="icon-btn"
                onClick={() => setSidebarOpen(true)}
                aria-label="Open sidebar"
                title="Open sidebar"
              >
                <PanelLeft size={18} />
              </button>
            )}
            <span className="topbar-title">
              {messages.length > 0 ? sessionTitle : "Personal Assistant"}
            </span>
          </div>

          <div className="topbar-right">
            {!sidebarOpen && (
              <button
                type="button"
                className="topbar-new-chat"
                onClick={handleNewChat}
              >
                <Plus size={15} />
                <span>New Chat</span>
              </button>
            )}
          </div>
        </header>

        <div
          ref={scrollContainerRef}
          className="chat-scroll-area"
          onScroll={handleScroll}
        >
          <div className="chat-container">
            {messages.length === 0 ? (
              <EmptyState onSelectPrompt={(prompt) => submitMessage(prompt)} />
            ) : (
              <div className="message-list">
                {messages.map((msg, index) => {
                  const isLastMessage = index === messages.length - 1;
                  const isStreaming =
                    loading && isLastMessage && msg.role === "assistant";
                  return (
                    <MessageItem
                      key={index}
                      message={msg}
                      isStreaming={isStreaming}
                    />
                  );
                })}
              </div>
            )}

            {error && (
              <div className="error-banner" role="alert">
                <div className="error-banner-left">
                  <AlertCircle size={16} style={{ flexShrink: 0 }} />
                  <span>{error}</span>
                </div>
                <button
                  type="button"
                  className="error-dismiss-btn"
                  onClick={() => setError(null)}
                  aria-label="Dismiss error"
                >
                  <X size={15} />
                </button>
              </div>
            )}

            <div ref={messagesEndRef} style={{ height: 1 }} />
          </div>
        </div>

        {showScrollBottom && (
          <button
            type="button"
            className="scroll-bottom-btn"
            onClick={() => {
              shouldAutoScrollRef.current = true;
              setShowScrollBottom(false);
              scrollToBottom("smooth");
            }}
            aria-label="Scroll to latest messages"
            title="Scroll to bottom"
          >
            <ArrowDown size={16} />
          </button>
        )}

        <ChatInput
          value={message}
          onChange={setMessage}
          onSubmit={sendMessage}
          onStop={stopGeneration}
          loading={loading}
          inputRef={inputRef}
        />
      </main>
    </div>
  );
}

export default App;
