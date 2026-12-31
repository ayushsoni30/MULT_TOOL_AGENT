import { MessageSquare, Moon, PanelLeftClose, Plus, Sun, Terminal } from "lucide-react";

function Sidebar({
  isOpen,
  onClose,
  onNewChat,
  sessionTitle,
  messageCount,
  theme,
  onToggleTheme,
}) {
  return (
    <>
      {isOpen && <div className="sidebar-backdrop" onClick={onClose} aria-hidden="true" />}

      <aside className={`sidebar ${isOpen ? "" : "collapsed"}`} aria-label="Sidebar">
        <div className="sidebar-inner">
          <div className="sidebar-header">
            <div className="brand">
              <div className="brand-mark" aria-hidden="true">
                <Terminal size={15} strokeWidth={2.2} />
              </div>
              <div className="brand-text">
                <span className="brand-name">Personal Assistant</span>
              </div>
            </div>

            <button
              type="button"
              className="icon-btn"
              onClick={onClose}
              aria-label="Close sidebar"
              title="Close sidebar"
            >
              <PanelLeftClose size={18} />
            </button>
          </div>

          <button type="button" className="new-chat-btn" onClick={onNewChat}>
            <Plus size={16} strokeWidth={2} />
            <span>New Chat</span>
          </button>

          <div className="sidebar-section">
            <div className="sidebar-section-label">Current Session</div>
            {messageCount > 0 ? (
              <div className="session-item" title={sessionTitle}>
                <MessageSquare size={15} strokeWidth={1.8} />
                <span className="session-item-title">{sessionTitle}</span>
              </div>
            ) : (
              <div className="session-empty-note">Start a conversation to begin.</div>
            )}
          </div>

          <div className="sidebar-footer">
            <button
              type="button"
              className="theme-toggle-btn"
              onClick={onToggleTheme}
              aria-label={`Switch to ${theme === "light" ? "dark" : "light"} theme`}
            >
              <span className="theme-toggle-label">
                {theme === "light" ? <Moon size={16} /> : <Sun size={16} />}
                <span>{theme === "light" ? "Dark mode" : "Light mode"}</span>
              </span>
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}

export default Sidebar;
