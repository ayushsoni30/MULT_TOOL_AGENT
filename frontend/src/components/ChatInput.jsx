import { useEffect, useRef } from "react";
import { ArrowUp, Square } from "lucide-react";

function ChatInput({
  value,
  onChange,
  onSubmit,
  onStop,
  loading,
  inputRef,
}) {
  const internalRef = useRef(null);
  const textareaRef = inputRef || internalRef;

  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 180)}px`;
  }, [value, textareaRef]);

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      if (!loading && value.trim()) {
        onSubmit(e);
      }
    }
  };

  return (
    <div className="composer-area">
      <form className="composer-form" onSubmit={onSubmit}>
        <div className="composer-box">
          <textarea
            ref={textareaRef}
            className="composer-textarea"
            rows={1}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Message Personal Assistant..."
            aria-label="Message input"
          />

          <div className="composer-actions">
            {loading && (
              <button
                type="button"
                className="stop-btn"
                onClick={onStop}
                aria-label="Stop generating"
                title="Stop generating"
              >
                <Square size={14} fill="currentColor" />
              </button>
            )}

            <button
              type="submit"
              className="send-btn"
              disabled={loading || !value.trim()}
              aria-label="Send message"
              title="Send message"
            >
              <ArrowUp size={17} strokeWidth={2.2} />
            </button>
          </div>
        </div>
        <div className="composer-hint">
          Press Enter to send, Shift + Enter for a new line
        </div>
      </form>
    </div>
  );
}

export default ChatInput;
