import { useState, useRef, useEffect } from "react";

const STARTER_MESSAGES = [
  { id: 1, role: "assistant", text: "Hey! I'm NexusAI. Ask me anything — I'm connected to the backend and ready to help!", time: now() },
];

function now() {
  return new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

const SUGGESTIONS = [
  "Explain quantum computing simply",
  "Write a Python function to sort a list",
  "Give me 5 startup ideas for 2025",
  "How does the internet work?",
];

export default function App() {
  const [chats, setChats] = useState([
    { id: 1, title: "New Chat", messages: STARTER_MESSAGES },
  ]);
  const [activeChatId, setActiveChatId] = useState(1);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [backendOnline, setBackendOnline] = useState(false);
  const bottomRef = useRef(null);
  const inputRef = useRef(null);

  const activeChat = chats.find((c) => c.id === activeChatId);

  // Check if backend is online when app loads
  useEffect(() => {
    fetch("http://localhost:8000/")
      .then((r) => r.json())
      .then(() => setBackendOnline(true))
      .catch(() => setBackendOnline(false));
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [activeChat?.messages, loading]);

  function newChat() {
    const id = Date.now();
    setChats((prev) => [
      ...prev,
      { id, title: "New Chat", messages: [{ ...STARTER_MESSAGES[0], id: Date.now() }] },
    ]);
    setActiveChatId(id);
    inputRef.current?.focus();
  }

  function deleteChat(id) {
    if (chats.length === 1) return;
    const remaining = chats.filter((c) => c.id !== id);
    setChats(remaining);
    if (activeChatId === id) setActiveChatId(remaining[0].id);
  }

  async function sendMessage(text) {
    const msg = text || input.trim();
    if (!msg || loading) return;
    setInput("");

    const userMsg = { id: Date.now(), role: "user", text: msg, time: now() };

    setChats((prev) =>
      prev.map((c) =>
        c.id === activeChatId
          ? {
              ...c,
              title: c.title === "New Chat" ? msg.slice(0, 28) + (msg.length > 28 ? "…" : "") : c.title,
              messages: [...c.messages, userMsg],
            }
          : c
      )
    );

    setLoading(true);

    try {
      // Call the Python backend
      const response = await fetch("http://localhost:8000/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: [{ role: "user", content: msg }],
        }),
      });

      const data = await response.json();

      const aiMsg = {
        id: Date.now() + 1,
        role: "assistant",
        text: data.reply,
        time: now(),
      };

      setChats((prev) =>
        prev.map((c) =>
          c.id === activeChatId ? { ...c, messages: [...c.messages, aiMsg] } : c
        )
      );
    } catch (error) {
      // Show error message if backend is not reachable
      const errMsg = {
        id: Date.now() + 1,
        role: "assistant",
        text: "⚠️ Could not reach the backend. Make sure your Python server is running on http://localhost:8000",
        time: now(),
      };
      setChats((prev) =>
        prev.map((c) =>
          c.id === activeChatId ? { ...c, messages: [...c.messages, errMsg] } : c
        )
      );
    }

    setLoading(false);
  }

  function handleKey(e) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  }

  return (
    <div style={styles.root}>
      {/* Sidebar */}
      <aside
        style={{
          ...styles.sidebar,
          width: sidebarOpen ? 260 : 0,
          overflow: sidebarOpen ? "visible" : "hidden",
        }}
      >
        <div style={styles.sidebarInner}>
          <div style={styles.logo}>
            <div style={styles.logoIcon}>✦</div>
            <span style={styles.logoText}>NexusAI</span>
          </div>

          <button style={styles.newChatBtn} onClick={newChat}>
            <span style={{ fontSize: 18, lineHeight: 1 }}>+</span> New Chat
          </button>

          <p style={styles.historyLabel}>Recent</p>

          <div style={styles.chatList}>
            {chats.map((c) => (
              <div
                key={c.id}
                style={{
                  ...styles.chatItem,
                  background: c.id === activeChatId ? "rgba(255,255,255,0.08)" : "transparent",
                  borderLeft: c.id === activeChatId ? "2px solid #7c6ef7" : "2px solid transparent",
                }}
              >
                <span style={styles.chatItemTitle} onClick={() => setActiveChatId(c.id)}>
                  💬 {c.title}
                </span>
                {chats.length > 1 && (
                  <button style={styles.deleteBtn} onClick={() => deleteChat(c.id)}>
                    ×
                  </button>
                )}
              </div>
            ))}
          </div>

          <div style={styles.sidebarFooter}>
            <div style={styles.avatar}>U</div>
            <div>
              <div style={{ fontSize: 13, color: "#e0dffe", fontWeight: 500 }}>You</div>
              <div style={{ fontSize: 11, color: "#888" }}>Free Plan</div>
            </div>
          </div>
        </div>
      </aside>

      {/* Main */}
      <main style={styles.main}>
        <header style={styles.header}>
          <button style={styles.menuBtn} onClick={() => setSidebarOpen((v) => !v)}>
            {sidebarOpen ? "✕" : "☰"}
          </button>
          <span style={styles.headerTitle}>{activeChat?.title || "Chat"}</span>

          {/* Backend status dot — green = online, yellow = offline */}
          <div
            style={{
              ...styles.statusDot,
              background: backendOnline ? "#22c55e" : "#f59e0b",
            }}
            title={backendOnline ? "Backend connected ✓" : "Backend not connected"}
          />
          <span style={{ fontSize: 11, color: backendOnline ? "#22c55e" : "#f59e0b" }}>
            {backendOnline ? "Online" : "Offline"}
          </span>
        </header>

        <div style={styles.messages}>
          {activeChat?.messages.length === 1 && (
            <div style={styles.welcome}>
              <div style={styles.welcomeIcon}>✦</div>
              <h2 style={styles.welcomeTitle}>How can I help you today?</h2>
              <p style={styles.welcomeSub}>Ask me anything. I'm connected and ready.</p>
              <div style={styles.suggestions}>
                {SUGGESTIONS.map((s) => (
                  <button key={s} style={styles.suggestionBtn} onClick={() => sendMessage(s)}>
                    {s}
                  </button>
                ))}
              </div>
            </div>
          )}

          {activeChat?.messages.map((msg) => (
            <div
              key={msg.id}
              style={{
                ...styles.msgRow,
                justifyContent: msg.role === "user" ? "flex-end" : "flex-start",
              }}
            >
              {msg.role === "assistant" && <div style={styles.aiBubbleIcon}>✦</div>}
              <div
                style={{
                  ...styles.bubble,
                  ...(msg.role === "user" ? styles.userBubble : styles.aiBubble),
                }}
              >
                <p style={styles.bubbleText}>{msg.text}</p>
                <span style={styles.bubbleTime}>{msg.time}</span>
              </div>
            </div>
          ))}

          {loading && (
            <div style={{ ...styles.msgRow, justifyContent: "flex-start" }}>
              <div style={styles.aiBubbleIcon}>✦</div>
              <div style={{ ...styles.bubble, ...styles.aiBubble }}>
                <div style={styles.typingDots}>
                  <span style={{ ...styles.dot, animationDelay: "0s" }} />
                  <span style={{ ...styles.dot, animationDelay: "0.2s" }} />
                  <span style={{ ...styles.dot, animationDelay: "0.4s" }} />
                </div>
              </div>
            </div>
          )}

          <div ref={bottomRef} />
        </div>

        <div style={styles.inputBar}>
          <div style={styles.inputWrapper}>
            <textarea
              ref={inputRef}
              rows={1}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKey}
              placeholder="Message NexusAI..."
              style={styles.textarea}
            />
            <button
              style={{
                ...styles.sendBtn,
                opacity: input.trim() && !loading ? 1 : 0.4,
                cursor: input.trim() && !loading ? "pointer" : "default",
              }}
              onClick={() => sendMessage()}
              disabled={!input.trim() || loading}
            >
              ↑
            </button>
          </div>
          <p style={styles.disclaimer}>
            Press Enter to send · Shift+Enter for new line
          </p>
        </div>
      </main>

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;600;700&family=DM+Sans:wght@300;400;500&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body { background: #0d0d10; }
        ::-webkit-scrollbar { width: 4px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: #2a2a35; border-radius: 4px; }
        textarea { resize: none; }
        textarea:focus { outline: none; }
        @keyframes bounce {
          0%, 80%, 100% { transform: translateY(0); opacity: 0.4; }
          40% { transform: translateY(-6px); opacity: 1; }
        }
      `}</style>
    </div>
  );
}

const styles = {
  root: {
    display: "flex",
    height: "100vh",
    background: "#0d0d10",
    fontFamily: "'DM Sans', sans-serif",
    color: "#e8e6ff",
    overflow: "hidden",
  },
  sidebar: {
    background: "#111118",
    borderRight: "1px solid #1e1e2a",
    transition: "width 0.25s ease",
    flexShrink: 0,
    height: "100vh",
  },
  sidebarInner: {
    width: 260,
    height: "100%",
    display: "flex",
    flexDirection: "column",
    padding: "20px 14px",
    gap: 6,
  },
  logo: {
    display: "flex",
    alignItems: "center",
    gap: 10,
    padding: "4px 6px 16px",
  },
  logoIcon: {
    width: 32,
    height: 32,
    background: "linear-gradient(135deg, #7c6ef7, #a78bfa)",
    borderRadius: 8,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: 16,
    color: "#fff",
  },
  logoText: {
    fontFamily: "'Syne', sans-serif",
    fontSize: 18,
    fontWeight: 700,
    color: "#e8e6ff",
    letterSpacing: "-0.3px",
  },
  newChatBtn: {
    display: "flex",
    alignItems: "center",
    gap: 8,
    padding: "10px 14px",
    background: "linear-gradient(135deg, #7c6ef7, #9b87f7)",
    color: "#fff",
    border: "none",
    borderRadius: 10,
    fontSize: 14,
    fontWeight: 500,
    cursor: "pointer",
    marginBottom: 8,
    fontFamily: "'DM Sans', sans-serif",
  },
  historyLabel: {
    fontSize: 10,
    color: "#555",
    letterSpacing: "0.1em",
    textTransform: "uppercase",
    padding: "8px 8px 4px",
  },
  chatList: {
    flex: 1,
    overflowY: "auto",
    display: "flex",
    flexDirection: "column",
    gap: 2,
  },
  chatItem: {
    display: "flex",
    alignItems: "center",
    borderRadius: 8,
    padding: "2px 4px",
    transition: "background 0.15s",
  },
  chatItemTitle: {
    flex: 1,
    fontSize: 13,
    color: "#bbb",
    padding: "7px 6px",
    cursor: "pointer",
    overflow: "hidden",
    textOverflow: "ellipsis",
    whiteSpace: "nowrap",
  },
  deleteBtn: {
    background: "none",
    border: "none",
    color: "#555",
    fontSize: 18,
    cursor: "pointer",
    padding: "0 4px",
    lineHeight: 1,
  },
  sidebarFooter: {
    display: "flex",
    alignItems: "center",
    gap: 10,
    padding: "12px 8px 4px",
    borderTop: "1px solid #1e1e2a",
    marginTop: 8,
  },
  avatar: {
    width: 32,
    height: 32,
    borderRadius: "50%",
    background: "linear-gradient(135deg, #7c6ef7, #a78bfa)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: 13,
    fontWeight: 600,
    color: "#fff",
    flexShrink: 0,
  },
  main: {
    flex: 1,
    display: "flex",
    flexDirection: "column",
    height: "100vh",
    overflow: "hidden",
  },
  header: {
    display: "flex",
    alignItems: "center",
    gap: 8,
    padding: "14px 20px",
    borderBottom: "1px solid #1e1e2a",
    background: "#0d0d10",
    flexShrink: 0,
  },
  menuBtn: {
    background: "none",
    border: "none",
    color: "#888",
    fontSize: 18,
    cursor: "pointer",
    padding: 4,
  },
  headerTitle: {
    fontFamily: "'Syne', sans-serif",
    fontSize: 15,
    fontWeight: 600,
    color: "#ccc",
    flex: 1,
    overflow: "hidden",
    textOverflow: "ellipsis",
    whiteSpace: "nowrap",
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: "50%",
    transition: "background 0.3s",
  },
  messages: {
    flex: 1,
    overflowY: "auto",
    padding: "24px 20px",
    display: "flex",
    flexDirection: "column",
    gap: 20,
  },
  welcome: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    padding: "60px 20px 20px",
    gap: 12,
    textAlign: "center",
  },
  welcomeIcon: {
    fontSize: 36,
    background: "linear-gradient(135deg, #7c6ef7, #a78bfa)",
    WebkitBackgroundClip: "text",
    WebkitTextFillColor: "transparent",
  },
  welcomeTitle: {
    fontFamily: "'Syne', sans-serif",
    fontSize: 26,
    fontWeight: 700,
    color: "#e8e6ff",
    letterSpacing: "-0.5px",
  },
  welcomeSub: {
    fontSize: 14,
    color: "#666",
  },
  suggestions: {
    display: "flex",
    flexWrap: "wrap",
    gap: 8,
    justifyContent: "center",
    marginTop: 16,
    maxWidth: 560,
  },
  suggestionBtn: {
    padding: "9px 16px",
    background: "#16161f",
    border: "1px solid #2a2a38",
    borderRadius: 20,
    color: "#aaa",
    fontSize: 13,
    cursor: "pointer",
    fontFamily: "'DM Sans', sans-serif",
  },
  msgRow: {
    display: "flex",
    alignItems: "flex-end",
    gap: 10,
  },
  aiBubbleIcon: {
    width: 28,
    height: 28,
    borderRadius: 8,
    background: "linear-gradient(135deg, #7c6ef7, #a78bfa)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: 12,
    color: "#fff",
    flexShrink: 0,
    marginBottom: 2,
  },
  bubble: {
    maxWidth: "72%",
    padding: "12px 16px",
    borderRadius: 16,
    lineHeight: 1.6,
  },
  userBubble: {
    background: "linear-gradient(135deg, #7c6ef7, #9b87f7)",
    borderBottomRightRadius: 4,
  },
  aiBubble: {
    background: "#16161f",
    border: "1px solid #2a2a38",
    borderBottomLeftRadius: 4,
  },
  bubbleText: {
    fontSize: 14,
    color: "#e8e6ff",
    whiteSpace: "pre-wrap",
    wordBreak: "break-word",
  },
  bubbleTime: {
    display: "block",
    fontSize: 10,
    color: "rgba(255,255,255,0.3)",
    marginTop: 6,
    textAlign: "right",
  },
  typingDots: {
    display: "flex",
    gap: 5,
    padding: "2px 4px",
    alignItems: "center",
    height: 20,
  },
  dot: {
    width: 7,
    height: 7,
    borderRadius: "50%",
    background: "#7c6ef7",
    display: "inline-block",
    animation: "bounce 1.2s infinite ease-in-out",
  },
  inputBar: {
    padding: "16px 20px 12px",
    borderTop: "1px solid #1e1e2a",
    background: "#0d0d10",
    flexShrink: 0,
  },
  inputWrapper: {
    display: "flex",
    alignItems: "flex-end",
    gap: 10,
    background: "#16161f",
    border: "1px solid #2a2a38",
    borderRadius: 14,
    padding: "10px 10px 10px 16px",
  },
  textarea: {
    flex: 1,
    background: "transparent",
    border: "none",
    color: "#e8e6ff",
    fontSize: 14,
    fontFamily: "'DM Sans', sans-serif",
    lineHeight: 1.6,
    maxHeight: 120,
    overflow: "auto",
  },
  sendBtn: {
    width: 34,
    height: 34,
    borderRadius: 9,
    background: "linear-gradient(135deg, #7c6ef7, #9b87f7)",
    border: "none",
    color: "#fff",
    fontSize: 18,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
    transition: "opacity 0.2s",
    fontFamily: "inherit",
  },
  disclaimer: {
    textAlign: "center",
    fontSize: 11,
    color: "#444",
    marginTop: 8,
  },
};
