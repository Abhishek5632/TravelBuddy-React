import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import "../styles/Expenses.css";

const BASE_URL =
  import.meta.env.VITE_API_URL ||
  (window.location.hostname === "localhost"
    ? ""
    : "https://travelbuddy-hluu.onrender.com");

const SOCKET_URL =
  window.location.hostname === "localhost"
    ? "http://localhost:5001"
    : "https://travelbuddy-hluu.onrender.com";

function readStoredUser() {
  try {
    return JSON.parse(localStorage.getItem("user") || "{}");
  } catch {
    return {};
  }
}

function formatInr(paise = 0) {
  return (
    "₹" +
    (paise / 100).toLocaleString("en-IN", {
      minimumFractionDigits: paise % 100 ? 2 : 0,
      maximumFractionDigits: 2,
    })
  );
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
    script.src = `${SOCKET_URL}/socket.io/socket.io.js`;
    script.async = true;
    script.dataset.socketIo = "true";
    script.onload = () =>
      window.io ? resolve(window.io) : reject(new Error("io missing"));
    script.onerror = reject;
    document.body.appendChild(script);
  });
}

export default function TripExpensesPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const roomId = useMemo(() => searchParams.get("id") || "", [searchParams]);
  const token = localStorage.getItem("token") || "";

  const [data, setData] = useState(null);
  const [note, setNote] = useState({ text: "", bad: false });
  const [loading, setLoading] = useState(true);

  // Add-expense form state
  const [title, setTitle] = useState("");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState("");
  const [paidBy, setPaidBy] = useState("");
  const [splitAmong, setSplitAmong] = useState([]);
  const [submitting, setSubmitting] = useState(false);

  // Host budget input
  const [budgetInput, setBudgetInput] = useState("");

  // AI advice state
  const [aiLoading, setAiLoading] = useState(false);
  const [advice, setAdvice] = useState("");

  const formInitializedRef = useRef(false);
  const socketRef = useRef(null);

  const say = useCallback((text = "", bad = false) => {
    setNote({ text, bad });
  }, []);

  const roomApi = useCallback(
    async (path, options = {}) => {
      const url = `${BASE_URL}/api/rooms/${encodeURIComponent(roomId)}${path}`;
      const res = await fetch(url, {
        ...options,
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
          ...(options.headers || {}),
        },
      });
      const json = await res.json().catch(() => ({}));
      json._status = res.status;
      return json;
    },
    [roomId, token]
  );

  const loadExpenses = useCallback(async () => {
    if (!token || !roomId) return;
    try {
      const d = await roomApi("/expenses");
      if (!d.success) {
        alert(
          d.message ||
            (d._status === 404
              ? "The server does not have the expenses feature yet."
              : `Cannot open expenses (error ${d._status})`)
        );
        navigate(`/room?id=${encodeURIComponent(roomId)}`, { replace: true });
        return;
      }

      setData(d);
      setBudgetInput(d.room?.budgetPerPerson || "");

      if (!formInitializedRef.current) {
        setCategory(d.categories?.[0] || "");
        const me = String(readStoredUser().email || "").toLowerCase();
        const defaultPayer = d.members?.some((m) => m.email === me)
          ? me
          : d.members?.[0]?.email || "";
        setPaidBy(defaultPayer);
        setSplitAmong((d.members || []).map((m) => m.email));
        formInitializedRef.current = true;
      }
    } catch (err) {
      console.error("Failed to load expenses:", err);
      say("Could not load expenses.", true);
    } finally {
      setLoading(false);
    }
  }, [navigate, roomApi, roomId, say, token]);

  useEffect(() => {
    if (!token) {
      alert("Please login first");
      navigate("/signin", { replace: true });
      return;
    }
    loadExpenses();

    let mounted = true;
    loadSocketIoClient()
      .then((ioFn) => {
        if (!mounted || !ioFn) return;
        const socket = ioFn(`${SOCKET_URL}/rooms`, { auth: { token } });
        socketRef.current = socket;
        socket.on("connect", () => {
          socket.emit("open-room", roomId, () => {});
        });
        socket.on("expenses-updated", (payload) => {
          if (payload?.roomId === roomId) {
            loadExpenses();
          }
        });
      })
      .catch(() => {
        // Real-time updates unavailable; manual actions still reload data
      });

    return () => {
      mounted = false;
      socketRef.current?.disconnect?.();
      socketRef.current = null;
    };
  }, [loadExpenses, navigate, roomId, token]);

  function toggleSplitMember(email) {
    setSplitAmong((prev) =>
      prev.includes(email) ? prev.filter((e) => e !== email) : [...prev, email]
    );
  }

  async function handleAddExpense(e) {
    e.preventDefault();
    if (!splitAmong.length) {
      say("Choose at least one person to share this expense.", true);
      return;
    }

    setSubmitting(true);
    try {
      const d = await roomApi("/expenses", {
        method: "POST",
        body: JSON.stringify({
          title,
          amount,
          category,
          paidBy,
          splitAmong,
        }),
      });
      if (d.success) {
        setTitle("");
        setAmount("");
        say("");
        loadExpenses();
      } else {
        say(d.message || "Could not add expense.", true);
      }
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDeleteExpense(id) {
    if (!window.confirm("Delete this expense?")) return;
    const d = await roomApi(`/expenses/${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    if (d.success) {
      loadExpenses();
    } else {
      say(d.message || "Could not delete.", true);
    }
  }

  async function handleSaveBudget() {
    const d = await roomApi("/budget", {
      method: "POST",
      body: JSON.stringify({ budgetPerPerson: Number(budgetInput) || 0 }),
    });
    if (d.success) {
      say("Budget saved.");
      loadExpenses();
    } else {
      say(d.message || "Could not save budget.", true);
    }
  }

  async function handleGetAdvice() {
    setAiLoading(true);
    setAdvice("");
    try {
      const d = await roomApi("/expenses/advice", {
        method: "POST",
        body: "{}",
      });
      setAdvice(
        d.success ? d.advice : d.message || "Could not get advice."
      );
    } finally {
      setAiLoading(false);
    }
  }

  if (loading && !data) {
    return (
      <div className="tb-exp-wrap">
        <div className="tb-exp-empty">Loading expenses...</div>
      </div>
    );
  }

  if (!data) return null;

  const { room, totals, members, expenses, settlements, balances, categories } =
    data;

  const hasBudget = Boolean(room.budgetPerPerson);
  const budgetLeft = hasBudget
    ? room.budgetPerPerson * 100 * room.memberCount - totals.total
    : 0;

  const categoryEntries = Object.entries(totals.byCategory || {})
    .filter(([, value]) => value > 0)
    .sort((a, b) => b[1] - a[1]);
  const maxCategoryValue = Math.max(1, ...Object.values(totals.byCategory || { a: 0 }));

  const aiEnabled = Boolean(room.aiEnabled && room.aiAvailable);
  const aiSub = !room.aiEnabled
    ? "The host turned the AI assistant off for this room."
    : !room.aiAvailable
      ? "AI is not set up on the server yet."
      : "Get saving tips based on your real numbers.";

  return (
    <div className="tb-exp-wrap">
      <div className="tb-exp-head">
        <div>
          <h1>💸 {room.name} — expenses</h1>
          <div className="tb-exp-sub">
            📍 {room.destination} · {room.memberCount} travellers
          </div>
        </div>
        <Link
          className="tb-exp-btn ghost"
          to={`/room?id=${encodeURIComponent(roomId)}`}
        >
          ← Back to chat
        </Link>
      </div>

      {note.text && (
        <div className={`tb-exp-note ${note.bad ? "err" : ""}`}>
          {note.text}
        </div>
      )}

      <div className="tb-exp-stats">
        <div className="tb-exp-stat">
          <small>Total spent</small>
          <b>{formatInr(totals.total)}</b>
        </div>
        <div className="tb-exp-stat">
          <small>Per person (so far)</small>
          <b>{formatInr(totals.perPerson)}</b>
        </div>
        <div className="tb-exp-stat">
          <small>
            {hasBudget
              ? budgetLeft >= 0
                ? "Budget left (group)"
                : "Over budget by"
              : "Budget"}
          </small>
          <b className={hasBudget ? (budgetLeft >= 0 ? "good" : "bad") : ""}>
            {hasBudget ? formatInr(Math.abs(budgetLeft)) : "Not set"}
          </b>
        </div>
      </div>

      <div className="tb-exp-cols">
        <div>
          <div className="tb-exp-card">
            <h3>➕ Add an expense</h3>
            <form onSubmit={handleAddExpense}>
              <label htmlFor="exp-title">What was it for?</label>
              <input
                id="exp-title"
                maxLength={60}
                placeholder="e.g. Cab to Manali"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />

              <div className="tb-exp-two">
                <div>
                  <label htmlFor="exp-amt">Amount (₹)</label>
                  <input
                    id="exp-amt"
                    type="number"
                    min="1"
                    step="0.01"
                    placeholder="1200"
                    required
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                  />
                </div>
                <div>
                  <label htmlFor="exp-cat">Category</label>
                  <select
                    id="exp-cat"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                  >
                    {(categories || []).map((item) => (
                      <option key={item} value={item}>{item}</option>
                    ))}
                  </select>
                </div>
              </div>

              <label htmlFor="exp-paid">Paid by</label>
              <select
                id="exp-paid"
                value={paidBy}
                onChange={(e) => setPaidBy(e.target.value)}
              >
                {(members || []).map((member) => (
                  <option key={member.email} value={member.email}>
                    {member.name || member.email}
                  </option>
                ))}
              </select>

              <div className="tb-exp-split">
                <small>Split among</small>
                {(members || []).map((member) => (
                  <label key={member.email}>
                    <input
                      type="checkbox"
                      checked={splitAmong.includes(member.email)}
                      onChange={() => toggleSplitMember(member.email)}
                    />
                    {member.name || member.email}
                  </label>
                ))}
              </div>

              <button
                className="tb-exp-btn"
                type="submit"
                disabled={submitting}
              >
                {submitting ? "Adding..." : "Add expense"}
              </button>
            </form>
          </div>

          <div className="tb-exp-card">
            <h3>🧾 Expenses</h3>
            {(expenses || []).length === 0 ? (
              <div className="tb-exp-empty">No expenses yet.</div>
            ) : (
              <div className="tb-exp-list">
                {expenses.map((expense) => (
                  <div className="tb-exp-row" key={expense.id}>
                    <div>
                      <b>{expense.title}</b>
                      <small>
                        {expense.category} · Paid by {expense.paidByName || expense.paidBy}
                      </small>
                    </div>
                    <div className="tb-exp-row-end">
                      <b>{formatInr(expense.amount)}</b>
                      <button
                        type="button"
                        className="tb-exp-delete"
                        onClick={() => handleDeleteExpense(expense.id)}
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div>
          <div className="tb-exp-card">
            <h3>⚖️ Balances</h3>
            {(balances || []).length === 0 ? (
              <div className="tb-exp-empty">Everyone is settled.</div>
            ) : (
              <div className="tb-exp-list">
                {balances.map((balance) => (
                  <div className="tb-exp-row" key={balance.email}>
                    <span>{balance.name || balance.email}</span>
                    <b className={balance.amount >= 0 ? "good" : "bad"}>
                      {formatInr(Math.abs(balance.amount))}
                      {balance.amount >= 0 ? " to receive" : " to pay"}
                    </b>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="tb-exp-card">
            <h3>🤝 Settlements</h3>
            {(settlements || []).length === 0 ? (
              <div className="tb-exp-empty">No settlements needed.</div>
            ) : (
              <div className="tb-exp-list">
                {settlements.map((settlement, index) => (
                  <div className="tb-exp-row" key={`${settlement.from}-${settlement.to}-${index}`}>
                    <span>
                      {settlement.fromName || settlement.from} → {settlement.toName || settlement.to}
                    </span>
                    <b>{formatInr(settlement.amount)}</b>
                  </div>
                ))}
              </div>
            )}
          </div>

          {room.isHost && (
            <div className="tb-exp-card">
              <h3>🎯 Group budget</h3>
              <label htmlFor="exp-budget">Per person (₹)</label>
              <input
                id="exp-budget"
                type="number"
                min="0"
                step="0.01"
                value={budgetInput}
                onChange={(e) => setBudgetInput(e.target.value)}
              />
              <button
                type="button"
                className="tb-exp-btn"
                onClick={handleSaveBudget}
              >
                Save budget
              </button>
            </div>
          )}

          <div className="tb-exp-card">
            <h3>📊 Categories</h3>
            {categoryEntries.length === 0 ? (
              <div className="tb-exp-empty">No category data yet.</div>
            ) : (
              <div className="tb-exp-bars">
                {categoryEntries.map(([name, value]) => (
                  <div className="tb-exp-bar" key={name}>
                    <span>{name}</span>
                    <div>
                      <i style={{ width: `${(value / maxCategoryValue) * 100}%` }} />
                    </div>
                    <b>{formatInr(value)}</b>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="tb-exp-card">
            <h3>✨ AI saving tips</h3>
            <p>{aiSub}</p>
            {aiEnabled && (
              <button
                type="button"
                className="tb-exp-btn"
                disabled={aiLoading}
                onClick={handleGetAdvice}
              >
                {aiLoading ? "Thinking..." : "Get advice"}
              </button>
            )}
            {advice && <div className="tb-exp-advice">{advice}</div>}
          </div>
        </div>
      </div>
    </div>
  );
}
