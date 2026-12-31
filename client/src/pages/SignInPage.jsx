import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "../styles/SignIn.css";

const BASE_URL =
  window.location.hostname === "localhost"
    ? "http://localhost:5001"
    : "https://travelbuddy-hluu.onrender.com";

export default function SignInPage() {
  const navigate = useNavigate();
  const otpInputRef = useRef(null);
  const navTimerRef = useRef(null);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [signingIn, setSigningIn] = useState(false);

  const [requiresOtp, setRequiresOtp] = useState(false);
  const [loginChallengeId, setLoginChallengeId] = useState(null);
  const [otp, setOtp] = useState("");
  const [otpMessage, setOtpMessage] = useState("");
  const [verifyingOtp, setVerifyingOtp] = useState(false);

  const [flying, setFlying] = useState(false);

  useEffect(() => {
    if (requiresOtp) {
      otpInputRef.current?.focus();
    }
  }, [requiresOtp]);

  useEffect(() => {
    return () => {
      if (navTimerRef.current) clearTimeout(navTimerRef.current);
    };
  }, []);

  function handleSignUpTransition(e) {
    e.preventDefault();
    setFlying(true);
    navTimerRef.current = setTimeout(() => {
      navigate("/signup");
    }, 1000);
  }

  function completeLogin(result) {
    if (!result?.token) {
      alert("Authentication token was not received.");
      return;
    }

    localStorage.setItem("token", result.token);
    localStorage.setItem("user", JSON.stringify(result.user));
    window.dispatchEvent(new Event("storage"));

    alert(`Welcome back, ${result.user?.firstName || "Traveler"}!`);
    navigate("/profile");
  }

  async function handleSignInSubmit(e) {
    e.preventDefault();

    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail || !password) {
      alert("Please fill in all fields.");
      return;
    }

    setSigningIn(true);
    try {
      const res = await fetch(`${BASE_URL}/api/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: cleanEmail, password }),
      });

      const result = await res.json();

      if (!res.ok || !result.success) {
        alert(result.message || "Invalid email or password.");
        return;
      }

      if (result.requiresOtp) {
        setLoginChallengeId(result.challengeId);
        setRequiresOtp(true);
        setOtpMessage("OTP has been sent to your registered email.");
        return;
      }

      completeLogin(result);
    } catch (err) {
      console.error("Login error:", err);
      alert("Unable to connect to the server. Please try again later.");
    } finally {
      setSigningIn(false);
    }
  }

  async function handleVerifyOtp() {
    const cleanOtp = otp.trim();
    if (!loginChallengeId) {
      alert("Please login first.");
      return;
    }
    if (!/^\d{6}$/.test(cleanOtp)) {
      alert("Please enter a valid 6-digit OTP.");
      return;
    }

    setVerifyingOtp(true);
    try {
      const res = await fetch(`${BASE_URL}/api/verify-login-otp`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ challengeId: loginChallengeId, otp: cleanOtp }),
      });

      const result = await res.json();

      if (!res.ok || !result.success) {
        alert(result.message || "Invalid OTP.");
        return;
      }

      completeLogin(result);
    } catch (err) {
      console.error("OTP verification error:", err);
      alert("Unable to verify OTP. Please try again.");
    } finally {
      setVerifyingOtp(false);
    }
  }

  return (
    <div className="tb-signin-page">
      <div className="tb-signin-container">
        <div className="tb-signin-box">
          <h1>Welcome Back 👋</h1>
          <p>Sign in to continue your journey</p>

          <form onSubmit={handleSignInSubmit} className="tb-signin-form">
            <label htmlFor="signin-email">Email Address</label>
            <input
              type="email"
              id="signin-email"
              name="email"
              placeholder="Enter your email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />

            <label htmlFor="signin-password">Password</label>
            <input
              type="password"
              id="signin-password"
              name="password"
              placeholder="Enter your password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />

            {!requiresOtp && (
              <button
                type="submit"
                className="tb-signin-btn"
                disabled={signingIn}
              >
                {signingIn ? "Signing In..." : "Sign In 🚀"}
              </button>
            )}

            {requiresOtp && (
              <div className="tb-otp-section">
                <label htmlFor="signin-otp">Enter Login OTP</label>
                <input
                  ref={otpInputRef}
                  type="text"
                  id="signin-otp"
                  maxLength={6}
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  placeholder="Enter 6-digit OTP"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value)}
                />

                <button
                  type="button"
                  className="tb-signin-btn"
                  disabled={verifyingOtp}
                  onClick={handleVerifyOtp}
                >
                  {verifyingOtp ? "Verifying..." : "Verify OTP 🔐"}
                </button>

                {otpMessage && <p className="tb-otp-message">{otpMessage}</p>}
              </div>
            )}
          </form>
        </div>

        <div className="tb-signin-panel">
          <h2>New Here?</h2>
          <p>Join our travel community and explore the world together!</p>
          <Link to="/signup" onClick={handleSignUpTransition}>
            Sign Up ✈️
          </Link>
        </div>

        <div className={`tb-signin-plane ${flying ? "fly-right" : ""}`} aria-hidden="true">
          ✈️
        </div>
      </div>
    </div>
  );
}
