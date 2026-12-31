import { useState } from "react";
import { api } from "../services/api";

function LoginForm() {
  const [form, setForm] = useState({ email: "", password: "", otp: "" });
  const [challengeId, setChallengeId] = useState(null);
  const [message, setMessage] = useState("");

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  async function handleSubmit(e) {
    e.preventDefault();
    setMessage("");
    try {
      const data = challengeId
        ? await api("/api/verify-login-otp", { method: "POST", body: { challengeId, otp: form.otp } })
        : await api("/api/login", { method: "POST", body: form });

      if (data.requiresOtp) {
        setChallengeId(data.challengeId);
        setMessage(data.message);
        return;
      }
      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify(data.user));
      window.location.reload();
    } catch (err) {
      setMessage(err.message);
    }
  }

  return (
    <form className="card" onSubmit={handleSubmit}>
      <h3>Login</h3>
      <div className="grid">
        {challengeId ? (
          <div>
            <label htmlFor="otp">OTP</label>
            <input id="otp" name="otp" value={form.otp} onChange={change} required />
          </div>
        ) : (
          <>
            <div>
              <label htmlFor="email">Email</label>
              <input id="email" name="email" type="email" value={form.email} onChange={change} required />
            </div>
            <div>
              <label htmlFor="password">Password</label>
              <input id="password" name="password" type="password" value={form.password} onChange={change} required />
            </div>
          </>
        )}
      </div>
      <div style={{ marginTop: 20 }}>
        <button className="btn">{challengeId ? "Verify OTP" : "Login"}</button>
      </div>
      {message && <p className="note" style={{ marginTop: 12 }}>{message}</p>}
    </form>
  );
}

export default LoginForm;
