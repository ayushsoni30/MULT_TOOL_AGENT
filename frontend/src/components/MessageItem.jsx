import { useState } from "react";
import { Bot, Check, Copy, Loader2 } from "lucide-react";
import MarkdownRenderer from "./MarkdownRenderer";

function MessageItem({ message, isStreaming }) {
  const [copied, setCopied] = useState(false);

  if (message.role === "user") {
    return (
      <div className="message-row user">
        <div className="user-bubble">{message.content}</div>
      </div>
    );
  }

  const showThinking = isStreaming && !message.content;

  const handleCopyResponse = async () => {
    if (!message.content) return;
    try {
      await navigator.clipboard.writeText(message.content);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard API may be unavailable in restricted contexts
    }
  };

  return (
    <div className="message-row assistant">
      <div className="assistant-message">
        <div className="assistant-avatar" aria-hidden="true">
          <Bot size={16} strokeWidth={1.9} />
        </div>

        <div className="assistant-content-wrap">
          {showThinking ? (
            <div className="thinking-indicator" role="status" aria-live="polite">
              <Loader2 size={15} className="spin-icon" />
              <span>Thinking...</span>
            </div>
          ) : (
            <MarkdownRenderer content={message.content} />
          )}

          {!isStreaming && message.content && (
            <div className="message-actions">
              <button
                type="button"
                className="action-chip"
                onClick={handleCopyResponse}
                aria-label="Copy response"
              >
                {copied ? <Check size={13} /> : <Copy size={13} />}
                <span>{copied ? "Copied" : "Copy"}</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default MessageItem;
