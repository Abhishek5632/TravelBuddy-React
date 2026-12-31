import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import PageHero from "../components/PageHero";
import "../styles/Chat.css";

const BASE_URL =
  window.location.hostname === "localhost"
    ? "http://localhost:5001"
    : "https://travelbuddy-hluu.onrender.com";

function readStoredJson(key) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function loadSocketIoClient() {
  if (window.io) return Promise.resolve(window.io);
  return new Promise((resolve, reject) => {
    const existing = document.querySelector('script[data-socket-io="true"]');
    if (existing) {
      existing.addEventListener("load", () => resolve(window.io), { once: true });
      existing.addEventListener("error", reject, { once: true });
      return;
    }
    const script = document.createElement("script");
    script.src = `${BASE_URL}/socket.io/socket.io.js`;
    script.async = true;
    script.dataset.socketIo = "true";
    script.onload = () => (window.io ? resolve(window.io) : reject(new Error("io missing")));
    script.onerror = reject;
    document.body.appendChild(script);
  });
}

export default function ChatPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const to = useMemo(
    () => (searchParams.get("to") || "").trim().toLowerCase(),
    [searchParams]
  );

  const user = useMemo(() => readStoredJson("user"), []);
  const token = localStorage.getItem("token") || "";
  const myEmail = String(user?.email || "").trim().toLowerCase();

  const [messages, setMessages] = useState([]);
  const [draft, setDraft] = useState("");
  const [sending, setSending] = useState(false);
  const [loading, setLoading] = useState(true);
  const [statusNote, setStatusNote] = useState("");

  const messagesBoxRef = useRef(null);
  const messagesCountRef = useRef(0);
  const socketRef = useRef(null);

  const apiBase = window.location.port === "5173" ? "" : BASE_URL;

  const clearSessionAndLogin = useCallback(() => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/signin", { replace: true });
  }, [navigate]);

  useEffect(() => {
    if (!to) {
      alert("Invalid chat link");
      navigate("/profile", { replace: true });
      return;
    }
    if (!user || !token) {
      alert("Please login first");
      navigate("/signin", { replace: true });
      return;
    }
    if (!myEmail) {
      alert("Invalid user session");
      clearSessionAndLogin();
    }
  }, [clearSessionAndLogin, myEmail, navigate, to, token, user]);

  const fetchChat = useCallback(
    async ({ showErrors = false } = {}) => {
      if (!to || !myEmail || !token) return;
      try {
        const url = `${apiBase}/api/get-chat?user1=${encodeURIComponent(
          myEmail
        )}&user2=${encodeURIComponent(to)}`;
        const res = await fetch(url, {
          method: "GET",
          headers: { Authorization: `Bearer ${token}` },
        });
        const text = await res.text();
        let data = {};
        try {
          data = text ? JSON.parse(text) : {};
        } catch {
          data = {};
        }

        if (!res.ok) {
          if (res.status === 401 || res.status === 403) {
            if (showErrors) {
              setStatusNote(data.message || "Unable to load chat.");
              alert(data.message || "Unable to load chat.");
            }
            if (data.message?.toLowerCase().includes("session") || res.status === 401) {
              clearSessionAndLogin();
            }
            return;
          }
          if (showErrors) {
            setStatusNote(data.message || "Unable to load chat.");
            alert(data.message || "Unable to load chat.");
          }
          return;
        }

        if (data?.success && Array.isArray(data.messages)) {
          setStatusNote("");
          setMessages(data.messages);
          messagesCountRef.current = data.messages.length;
        }
      } catch (err) {
        if (showErrors) {
          console.error("Failed to load chat:", err);
          setStatusNote("Unable to load chat.");
          alert("Unable to load chat.");
        }
      } finally {
        setLoading(false);
      }
    },
    [apiBase, clearSessionAndLogin, myEmail, to, token]
  );

  useEffect(() => {
    if (!to || !myEmail || !token) {
      setLoading(false);
      return;
    }

    fetchChat({ showErrors: true });
    const pollTimer = setInterval(() => {
      fetchChat({ showErrors: false });
    }, 5000);

    let mounted = true;
    loadSocketIoClient()
      .then((ioFn) => {
        if (!mounted || !ioFn) return;
        const socket = ioFn(BASE_URL, {
          transports: ["websocket", "polling"],
        });
        socketRef.current = socket;
        socket.emit("join", { email: myEmail });

        socket.on("new-message", (payload) => {
          if (!payload) return;
          const msg = payload.message || payload;
          if (!msg.sender) return;
          if (msg.sender === to && msg.sender !== myEmail) {
            setMessages((prev) => {
              const next = [
                ...prev,
                {
                  text: msg.text,
                  sender: msg.sender,
                  time: msg.time || new Date().toISOString(),
                },
              ];
              messagesCountRef.current = next.length;
              return next;
            });
          }
        });
      })
      .catch(() => {
        // Polling fallback remains active if Socket.IO client is unavailable
      });

    return () => {
      mounted = false;
      clearInterval(pollTimer);
      socketRef.current?.disconnect?.();
      socketRef.current = null;
    };
  }, [fetchChat, myEmail, to, token]);

  useEffect(() => {
    const box = messagesBoxRef.current;
    if (box) {
      box.scrollTop = box.scrollHeight;
    }
  }, [messages]);

  async function handleSend() {
    const text = draft.trim();
    if (!text || sending || !to || !token) return;

    setSending(true);
    try {
      const res = await fetch(`${apiBase}/api/send-message`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ to, text }),
      });
      const textBody = await res.text();
      let data = {};
      try {
        data = textBody ? JSON.parse(textBody) : {};
      } catch {
        data = {};
      }

      if (!res.ok) {
        alert(data.message || "Message could not be sent.");
        if (
          (res.status === 401 || res.status === 403) &&
          data.message &&
          data.message.toLowerCase().includes("session")
        ) {
          clearSessionAndLogin();
        }
        return;
      }

      if (data?.success) {
        setMessages((prev) => {
          const next = [
            ...prev,
            { text, sender: myEmail, time: new Date().toISOString() },
          ];
          messagesCountRef.current = next.length;
          return next;
        });
        setDraft("");
      }
    } catch (err) {
      console.error("Send message error:", err);
      alert("Unable to send message. Please try again.");
    } finally {
      setSending(false);
    }
  }

  const backTo = `/companion-profile?email=${encodeURIComponent(to)}`;

  return (
    <div className="tb-chat-page">
   <PageHero
title="Buddy Inbox"
subtitle="Plan meetups, share routes, and stay in sync"
  icons={["💬", "🧭", "✈️", "📍"]}
/>



      <div className="tb-chat-box">
        <div className="tb-chat-header">
          <Link to={backTo} className="tb-chat-back-btn">
            ← Back
          </Link>
          <span>{to || "..."}</span>
        </div>

        <div className="tb-chat-messages" ref={messagesBoxRef}>
          {loading ? (
            <p className="tb-chat-empty">Loading messages…</p>
          ) : statusNote ? (
            <p className="tb-chat-empty">{statusNote}</p>
          ) : messages.length === 0 ? (
            <p className="tb-chat-empty">No messages yet. Say hello!</p>
          ) : (
            messages.map((m, idx) => {
              const isMe = m.sender === myEmail;
              return (
                <div
                  key={m._id || `${m.time || idx}-${idx}`}
                  className={`tb-chat-msg ${isMe ? "me" : "them"}`}
                >
                  {String(m.text ?? "")}
                  <span className="tb-chat-time">
                    {new Date(m.time).toLocaleString()}
                  </span>
                </div>
              );
            })
          )}
        </div>

        <div className="tb-chat-input-area">
          <input
            type="text"
            value={draft}
            placeholder="Type a message..."
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") handleSend();
            }}
          />
          <button type="button" disabled={sending} onClick={handleSend}>
            {sending ? "Sending..." : "Send"}
          </button>
        </div>
      </div>
    </div>
  );
}
