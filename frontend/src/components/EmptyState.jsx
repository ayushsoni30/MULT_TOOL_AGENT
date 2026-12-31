import { Bot, CloudSun, Code2, Globe, Newspaper } from "lucide-react";

const SUGGESTED_PROMPTS = [
  {
    icon: Globe,
    title: "Research a topic",
    description: "Summarize recent developments in a field with sources",
    prompt: "Search the web for the latest developments in open-source AI agents and summarize key takeaways.",
  },
  {
    icon: CloudSun,
    title: "Check the weather",
    description: "Get current conditions and forecast for any city",
    prompt: "What is the current weather in New York?",
  },
  {
    icon: Newspaper,
    title: "Latest headlines",
    description: "Catch up on today's top technology or world news",
    prompt: "Give me a concise briefing of today's top technology news.",
  },
  {
    icon: Code2,
    title: "Write or explain code",
    description: "Draft clean functions, debug errors, or review logic",
    prompt: "Write a clean Python function to debounce async calls with an example and time complexity notes.",
  },
];

function EmptyState({ onSelectPrompt }) {
  return (
    <div className="empty-state">
      <div className="empty-icon-wrap" aria-hidden="true">
        <Bot size={22} strokeWidth={1.8} />
      </div>
      <h1 className="empty-title">How can I help you today?</h1>
      <p className="empty-subtitle">
        Ask a question, search the web, check weather or news, or work through technical problems.
      </p>

      <div className="prompt-grid">
        {SUGGESTED_PROMPTS.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.title}
              type="button"
              className="prompt-card"
              onClick={() => onSelectPrompt(item.prompt)}
            >
              <Icon size={17} strokeWidth={1.8} className="prompt-card-icon" />
              <div>
                <div className="prompt-card-title">{item.title}</div>
                <div className="prompt-card-desc">{item.description}</div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export default EmptyState;
