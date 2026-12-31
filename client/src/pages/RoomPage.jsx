import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { io } from "socket.io-client";

import "../styles/Room.css";

const BASE_URL =
  import.meta.env.VITE_API_URL ||
  (window.location.hostname === "localhost"
    ? "http://localhost:5001"
    : "https://travelbuddy-hluu.onrender.com");

function readToken() {
  return localStorage.getItem("token") || "";
}

function readStoredUser() {
  try {
    const raw = localStorage.getItem("user");
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function normalizeHandle(val = "") {
  return String(val).toLowerCase().trim().split("@")[0];
}

function isEmailLike(value = "") {
  return typeof value === "string" && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
}

function isAiSender(msg, rawSenderStr = "", senderEmail = "") {
  if (msg?.ai || msg?.isAi || msg?.fromAi || msg?.role === "assistant") return true;
  const combined = `${rawSenderStr} ${senderEmail} ${msg?.senderName || ""}`.toLowerCase();
  return (
    combined.includes("ai@travelbuddy") ||
    combined.includes("travelbuddy ai") ||
    combined.trim() === "ai"
  );
}

function formatEmailLocalName(email = "") {
  const local = String(email).split("@")[0] || "";
  const cleaned = local.replace(/[._-]+/g, " ").trim();
  if (!cleaned) return "Traveller";
  return cleaned.replace(/\b\w/g, (ch) => ch.toUpperCase());
}

function extractName(obj) {
  if (!obj || typeof obj !== "object") return "";
  const candidates = [
    obj.name,
    obj.fullName,
    obj.displayName,
    obj.username,
    obj.profile?.name,
    obj.user?.name,
  ];
  const found = candidates.find(
    (v) => typeof v === "string" && v.trim() && !isEmailLike(v)
  );
  return found ? found.trim() : "";
}

function buildMemberMaps(room) {
  const byId = new Map();
  const byEmail = new Map();

  const lists = [
    room?.members,
    room?.participants,
    room?.users,
    room?.createdBy,
    room?.owner,
  ];

  for (const entry of lists) {
    const items = Array.isArray(entry) ? entry : entry ? [entry] : [];
    for (const m of items) {
      if (!m || typeof m !== "object") continue;
      const memberObj = m.user && typeof m.user === "object" ? m.user : m;
      const name = extractName(memberObj) || extractName(m);
      const id = memberObj._id || memberObj.id || m.userId || m._id || m.id || "";
      const email = (memberObj.email || m.email || "").toLowerCase().trim();

      if (id && name) byId.set(String(id), name);
      if (email && name) byEmail.set(email, name);
    }
  }

  return { byId, byEmail };
}

function resolveSenderMeta(msg, currentUser, memberMaps) {
  const senderObj =
    typeof msg?.sender === "object" && msg.sender !== null ? msg.sender : null;
  const authorObj =
    typeof msg?.author === "object" && msg.author !== null ? msg.author : null;

  const senderId = String(
    msg?.senderId ||
      msg?.userId ||
      msg?.authorId ||
      senderObj?._id ||
      senderObj?.id ||
      authorObj?._id ||
      authorObj?.id ||
      ""
  );

  const rawSenderStr =
    typeof msg?.sender === "string"
      ? msg.sender
      : typeof msg?.author === "string"
        ? msg.author
        : "";

  const senderEmail = String(
    msg?.senderEmail ||
      msg?.email ||
      senderObj?.email ||
      authorObj?.email ||
      (isEmailLike(rawSenderStr) ? rawSenderStr : "") ||
      ""
  )
    .toLowerCase()
    .trim();

  if (isAiSender(msg, rawSenderStr, senderEmail)) {
    return { senderName: "TravelBuddy AI", senderId, isAi: true, isSelf: false };
  }

  const currentUserId = String(currentUser?._id || currentUser?.id || "");
  const currentUserEmail = String(currentUser?.email || "").toLowerCase().trim();
  const currentUserHandle = normalizeHandle(
    currentUser?.email || currentUser?.username || ""
  );

  const msgHandles = [
    senderEmail,
    rawSenderStr,
    msg?.senderName,
    msg?.authorName,
    msg?.username,
  ]
    .map(normalizeHandle)
    .filter(Boolean);

  const isSelf = Boolean(
    (currentUserId && senderId && currentUserId === senderId) ||
      (currentUserEmail && senderEmail && currentUserEmail === senderEmail) ||
      (currentUserHandle && msgHandles.includes(currentUserHandle))
  );

  const myProfileName = extractName(currentUser) || currentUser?.firstName || "You";
  if (isSelf) {
    return { senderName: myProfileName, senderId, isAi: false, isSelf: true };
  }

  if (senderId && memberMaps.byId.has(senderId)) {
    return {
      senderName: memberMaps.byId.get(senderId),
      senderId,
      isAi: false,
      isSelf: false,
    };
  }
  if (senderEmail && memberMaps.byEmail.has(senderEmail)) {
    return {
      senderName: memberMaps.byEmail.get(senderEmail),
      senderId,
      isAi: false,
      isSelf: false,
    };
  }

  const direct = [
    msg?.senderName,
    msg?.authorName,
    msg?.profileName,
    msg?.userName,
    extractName(senderObj),
    extractName(authorObj),
    rawSenderStr && !isEmailLike(rawSenderStr) ? rawSenderStr : "",
  ].find((v) => typeof v === "string" && v.trim());

  if (direct) {
    const directHandle = normalizeHandle(direct);
    if (currentUserHandle && directHandle === currentUserHandle) {
      return { senderName: myProfileName, senderId, isAi: false, isSelf: true };
    }
    return { senderName: direct.trim(), senderId, isAi: false, isSelf: false };
  }

  if (senderEmail) {
    return {
      senderName: formatEmailLocalName(senderEmail),
      senderId,
      isAi: false,
      isSelf: false,
    };
  }

  return { senderName: "Traveller", senderId, isAi: false, isSelf: false };
}

function renderFormattedText(raw = "") {
  const text = String(raw);
  const parts = text.split(/(\*\*[^*]+\*\*)/g);

  return parts.map((part, idx) => {
    if (part.startsWith("**") && part.endsWith("**")) {
      return <strong key={idx}>{part.slice(2, -2)}</strong>;
    }
    return <span key={idx}>{part}</span>;
  });
}

export default function RoomPage() {
  const [searchParams] = useSearchParams();
  const roomId = useMemo(() => searchParams.get("id") || "", [searchParams]);

  const [room, setRoom] = useState(null);
  const [messages, setMessages] = useState([]);
  const [currentUser] = useState(() => readStoredUser());
  const [draft, setDraft] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");

  const [notice, setNotice] = useState("");
  const [aiTyping, setAiTyping] = useState(false);

  const socketRef = useRef(null);
  const messagesEndRef = useRef(null);
  const memberMaps = useMemo(() => buildMemberMaps(room), [room]);

  const roomTitle = room?.name || room?.title || room?.destination || "Trip Room";
  const roomDestination = room?.destination || room?.location || "";

  useEffect(() => {
    document.title = `${roomTitle} | TravelBuddy`;
  }, [roomTitle]);

  useEffect(() => {
    if (!roomId) {
      setLoading(false);
      setError("Missing room ID.");
      return;
    }

    const controller = new AbortController();
    const token = readToken();

    async function loadRoom() {
      setLoading(true);
      setError("");
      try {
        const res = await fetch(
          `${BASE_URL}/api/rooms/${encodeURIComponent(roomId)}`,
          {
            signal: controller.signal,
            headers: token ? { Authorization: `Bearer ${token}` } : {},
          }
        );
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();
        const loadedRoom = data.room || data;
        setRoom({ ...loadedRoom, members: data.members || [] });
        setMessages(
          Array.isArray(data.messages)
            ? data.messages
            : Array.isArray(loadedRoom?.messages)
              ? loadedRoom.messages
              : []
        );
      } catch (err) {
        if (err.name !== "AbortError") {
          setError("Could not load this trip room.");
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }

    loadRoom();
    return () => controller.abort();
  }, [roomId]);

  // live chat: server messages Socket.IO se bhejta aur leta hai
  useEffect(() => {
    if (!roomId) return;
    const socket = io(`${BASE_URL}/rooms`, { auth: { token: readToken() } });
    socketRef.current = socket;

    socket.on("connect", () => {
      setError("");
      socket.emit("open-room", roomId, (a) => {
        if (!a?.ok) setError("Could not open the live chat.");
      });
    });
    socket.on("connect_error", () => setError("Cannot connect to chat. Please log in again."));
    socket.on("room-message", (m) => {
      if (m.roomId === roomId) setMessages((prev) => [...prev, m]);
    });
    socket.on("ai-typing", (x) => {
      if (x.roomId === roomId) setAiTyping(x.on);
    });
    socket.on("room-notice", (x) => {
      if (x.roomId === roomId) setNotice(x.text);
    });

    return () => socket.disconnect();
  }, [roomId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length]);

  function handleSend(e) {
    e.preventDefault();
    const text = draft.trim();
    const socket = socketRef.current;
    if (!text || sending) return;
    if (!socket?.connected) {
      setError("Chat is not connected. Please wait a moment.");
      return;
    }

    setSending(true);
    setNotice("");
    setError("");
    socket.timeout(8000).emit("send", { roomId, text }, (timeoutError, a) => {
      setSending(false);
      if (timeoutError || !a?.ok) setError("Message not sent.");
      else setDraft("");
    });
  }

  return (
    <div className="room-page">
  

      <main className="room-shell">
        {loading ? (
          <div className="room-header">Loading trip room…</div>
        ) : error && !room ? (
          <div className="room-header">
            <p>{error}</p>
            <Link className="room-btn-outline" to="/trip-rooms">
              All rooms
            </Link>
          </div>
        ) : (
          <>
            <header className="room-header">
              <div className="room-header-info">
                <h1 className="room-title">{roomTitle}</h1>
                <p className="room-meta">
                  {roomDestination ? `📍 ${roomDestination}` : "Shared trip"}
                  {room?.date ? ` • ${room.date}` : ""}
                  {Array.isArray(room?.members)
                    ? ` • ${room.members.length} travellers`
                    : ""}
                </p>
              </div>
              <div className="room-actions">
                <Link className="room-btn-outline" to="/trip-rooms">
                  All rooms
                </Link>
              </div>
            </header>

            {error && <div className="room-banner-error">{error}</div>}

            <section className="room-messages" aria-live="polite">
              {messages.length === 0 ? (
                <p className="room-empty">
                  No messages yet. Start the conversation or ask @ai.
                </p>
              ) : (
                messages.map((m, i) => {
                  const { senderName, isAi, isSelf } = resolveSenderMeta(
                    m,
                    currentUser,
                    memberMaps
                  );
                  const content = m.text || m.content || "";

                  return (
                    <article
                      key={m._id || m.id || i}
                      className={`room-msg ${isAi ? "ai" : isSelf ? "self" : ""}`}
                    >
                      <div className="room-msg-author">{senderName}</div>
                      <div className="room-msg-body">
                        {renderFormattedText(content)}
                      </div>
                    </article>
                  );
                })
              )}
              {aiTyping && <p className="room-empty">🤖 AI is typing…</p>}
              {notice && <p className="room-empty">{notice}</p>}
              <div ref={messagesEndRef} />
            </section>

            <form className="room-composer" onSubmit={handleSend}>
              <input
                type="text"
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                placeholder="Message the group… (start with @ai to ask the AI)"
                disabled={sending}
              />
              <button type="submit" disabled={sending || !draft.trim()}>
                {sending ? "Sending…" : "Send"}
              </button>
            </form>
          </>
        )}
      </main>

    </div>
  );
}