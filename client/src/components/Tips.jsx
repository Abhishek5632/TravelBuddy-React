import { useState } from "react";

function Tips({ tips, onRefine, loading }) {
  const [text, setText] = useState("");

  function handleSubmit(e) {
    e.preventDefault();
    if (!text.trim()) return;
    onRefine(text.trim());
    setText("");
  }

  return (
    <div className="card">
      <h3 style={{ marginBottom: 8 }}>💡 Tips</h3>
      <ul style={{ paddingLeft: 20 }}>
        {tips.map((t, i) => <li key={i}>{t}</li>)}
      </ul>
      <h3 style={{ margin: "18px 0 8px" }}>Refine this plan</h3>
      <form onSubmit={handleSubmit} style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
        <input
          style={{ flex: 1, minWidth: 220 }}
          maxLength="300"
          placeholder='e.g. "make day 2 cheaper" or "add more street food"'
          value={text}
          onChange={(e) => setText(e.target.value)}
        />
        <button className="btn ghost" disabled={loading}>Update plan</button>
      </form>
    </div>
  );
}

export default Tips;
