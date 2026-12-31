import { useState } from "react";

const BOT_REPLIES = {
  hi: "Hey there! 👋 How can I help you with your travel plans?",
  trip: "We offer a variety of amazing trips! Check the 'Explore Trips' section 🧭",
  book: "To book a trip, go to the 'Find Companion' or 'Plan a Trip' section.",
};

function getBotReply(text) {
  const lower = text.toLowerCase();
  if (lower.includes("hi") || lower.includes("hello")) return BOT_REPLIES.hi;
  if (lower.includes("trip")) return BOT_REPLIES.trip;
  if (lower.includes("book")) return BOT_REPLIES.book;
  return "Thanks for asking! Check AI Trip Planner or Find Companion for more details.";
}

export default function FloatingChatbot() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState([
    {
      sender: "bot",
      text: "Hi there! 👋 I’m your TravelBuddy Assistant. Ask me about trips, booking, companions, or support!",
    },
  ]);

  async function handleSend(e) {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed) return;

    setMessages((prev) => [...prev, { sender: "user", text: trimmed }]);
    setInput("");

    try {
      const res = await fetch("/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: trimmed }),
      });
      if (res.ok) {
        const data = await res.json();
        if (data?.reply) {
          setMessages((prev) => [...prev, { sender: "bot", text: data.reply }]);
          return;
        }
      }
    } catch {
      // Fallback to local helper replies below
    }

    setMessages((prev) => [...prev, { sender: "bot", text: getBotReply(trimmed) }]);
  }

  return (
    <>
      <button
        type="button"
        className="tb-chatbot-toggle"
        aria-label="Toggle TravelBuddy Assistant"
        onClick={() => setOpen((prev) => !prev)}
      >
        <i className="fas fa-comment-dots" />
      </button>

      {open && (
        <div className="tb-chatbot" role="dialog" aria-label="TravelBuddy Assistant">
          <div className="tb-chatbot-header">
            <span>💬 TravelBuddy Assistant</span>
            <button
              type="button"
              className="tb-chatbot-close"
              aria-label="Close chat"
              onClick={() => setOpen(false)}
            >
              ×
            </button>
          </div>

          <div className="tb-chatbot-body">
            {messages.map((m, idx) => (
              <div
                key={idx}
                className={m.sender === "user" ? "tb-user-msg" : "tb-bot-msg"}
              >
                {m.text}
              </div>
            ))}
          </div>

          <form className="tb-chatbot-input" onSubmit={handleSend}>
            <input
              type="text"
              placeholder="Type your question..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
            />
            <button type="submit">Send</button>
          </form>
        </div>
      )}
    </>
  );
}
