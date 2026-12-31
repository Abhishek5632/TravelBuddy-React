import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import PageHero from "../components/pagehero";
import "../styles/Safety.css";

const STORAGE_CONTACTS_KEY = "tb_safety_contacts";
const STORAGE_PENDING_SOS_KEY = "tb_pending_sos";

function readJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function writeJson(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore storage quota errors
  }
}

function removeKey(key) {
  try {
    localStorage.removeItem(key);
  } catch {
    // ignore
  }
}

function getGeoTips(code) {
  const isBrave = Boolean(navigator.brave);
  if (code === 1) {
    return [
      "Click the 🔒 icon at the left of the address bar → set Location to Allow → reload this page.",
      "On a Mac also check System Settings → Privacy & Security → Location Services → turn on for your browser.",
    ];
  }
  return [
    (isBrave
      ? 'Brave blocks Google\'s location service by default: open brave://settings/privacy and turn on "Use Google services for geolocation", then restart Brave. '
      : "") +
      "On a Mac: System Settings → Privacy & Security → Location Services → turn on for your browser.",
    "Laptops have no GPS and may be inaccurate or fail. Open this page on your phone (needs the https:// address of your deployed site) for real GPS.",
    "Connect to Wi-Fi if you are on a wired connection, or move near a window / outdoors.",
  ];
}

function getGeoMessage(code) {
  const messages = {
    1: "Location permission is blocked for this site.",
    2: "This device could not work out where it is.",
    3: "Finding your location took too long.",
    4: "This browser does not support location.",
  };
  return messages[code] || "Location is not available.";
}

export default function SafetyPage() {
  const navigate = useNavigate();

  const token = localStorage.getItem("token");

  const initialContacts = (() => {
    const saved = readJson(STORAGE_CONTACTS_KEY, {});
    const user = readJson("user", {});
    return {
      c1: saved.c1 || "",
      c2: saved.c2 || "",
      c3: saved.c3 || "",
      phone: saved.phone || user.emergencyContact?.phone || "",
      remember: saved.remember ?? true,
    };
  })();

  const [c1, setC1] = useState(initialContacts.c1);
  const [c2, setC2] = useState(initialContacts.c2);
  const [c3, setC3] = useState(initialContacts.c3);
  const [phone, setPhone] = useState(initialContacts.phone);
  const [remember, setRemember] = useState(initialContacts.remember);

  const [label, setLabel] = useState("");
  const [hours, setHours] = useState("12");
  const [checkin, setCheckin] = useState("0");
  const [extendMinutes, setExtendMinutes] = useState("");
  const [starting, setStarting] = useState(false);
  const [startError, setStartError] = useState("");
  const [copied, setCopied] = useState(false);

  const [sharing, setSharing] = useState(null);
  const [netStatus, setNetStatus] = useState({ cls: "", text: "starting…" });
  const [lastSent, setLastSent] = useState("—");
  const [accuracyText, setAccuracyText] = useState("—");
  const [batteryText, setBatteryText] = useState("—");

  const [geoHelp, setGeoHelp] = useState(null); // { code, msg, tips }

  const [sosFillPct, setSosFillPct] = useState(0);
  const [sosPanelOpen, setSosPanelOpen] = useState(false);
  const [sosStatus, setSosStatus] = useState("");

  const sosOutRef = useRef(null);
  const watchIdRef = useRef(null);
  const posRef = useRef(null);
  const geoCodeRef = useRef(0);
  const lowAccRef = useRef(false);
  const wakeRef = useRef(null);
  const sharingRef = useRef(null);
  const sendTimerRef = useRef(null);
  const retryTimerRef = useRef(null);
  const holdStartRef = useRef(0);
  const holdRafRef = useRef(0);
  const holdingRef = useRef(false);

  sharingRef.current = sharing;

  const getContactsList = useCallback(
    () => [c1, c2, c3].map((v) => v.trim()).filter(Boolean),
    [c1, c2, c3]
  );

  useEffect(() => {
    if (remember) {
      writeJson(STORAGE_CONTACTS_KEY, { c1, c2, c3, phone, remember: true });
    } else {
      removeKey(STORAGE_CONTACTS_KEY);
    }
  }, [c1, c2, c3, phone, remember]);

  const api = useCallback(
    async (path, body, method = "POST") => {
      const currentToken = localStorage.getItem("token");
      const res = await fetch("/api" + path, {
        method,
        headers: {
          "Content-Type": "application/json",
          Authorization: "Bearer " + currentToken,
        },
        body: method === "GET" ? undefined : JSON.stringify(body || {}),
      });
      if (res.status === 401 || res.status === 403) {
        localStorage.removeItem("token");
        navigate("/signin");
        throw new Error("auth");
      }
      const data = await res.json().catch(() => ({}));
      if (!res.ok || data.success === false) {
        const err = new Error(data.message || "Request failed");
        err.status = res.status;
        throw err;
      }
      return data;
    },
    [navigate]
  );

  const openGeoHelp = useCallback((code) => {
    const safeCode = code || 2;
    setGeoHelp({
      code: safeCode,
      msg: getGeoMessage(safeCode),
      tips: getGeoTips(safeCode),
    });
  }, []);

  const stopGPS = useCallback(() => {
    if (watchIdRef.current !== null) {
      navigator.geolocation?.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
    }
  }, []);

  const startGPS = useCallback(() => {
    if (watchIdRef.current !== null) return;
    if (!navigator.geolocation) {
      geoCodeRef.current = 4;
      openGeoHelp(4);
      return;
    }

    const opts = lowAccRef.current
      ? { enableHighAccuracy: false, maximumAge: 60000, timeout: 20000 }
      : { enableHighAccuracy: true, maximumAge: 10000, timeout: 30000 };

    watchIdRef.current = navigator.geolocation.watchPosition(
      (p) => {
        posRef.current = {
          lat: p.coords.latitude,
          lng: p.coords.longitude,
          accuracy: p.coords.accuracy,
          at: Date.now(),
        };
        geoCodeRef.current = 0;
        setGeoHelp(null);
      },
      (e) => {
        const code = e && e.code ? e.code : 2;
        geoCodeRef.current = code;
        if (code !== 1 && !lowAccRef.current) {
          lowAccRef.current = true;
          stopGPS();
          startGPS();
          return;
        }
        openGeoHelp(code);
      },
      opts
    );
  }, [openGeoHelp, stopGPS]);

  const getFix = useCallback((maxAgeMs = 60000) => {
    return new Promise((resolve) => {
      const currentPos = posRef.current;
      if (currentPos && Date.now() - currentPos.at < maxAgeMs) {
        return resolve(currentPos);
      }
      if (!navigator.geolocation) return resolve(currentPos);
      navigator.geolocation.getCurrentPosition(
        (p) => {
          const next = {
            lat: p.coords.latitude,
            lng: p.coords.longitude,
            accuracy: p.coords.accuracy,
            at: Date.now(),
          };
          posRef.current = next;
          geoCodeRef.current = 0;
          setGeoHelp(null);
          resolve(next);
        },
        () => resolve(posRef.current),
        {
          enableHighAccuracy: !lowAccRef.current,
          timeout: 10000,
          maximumAge: 30000,
        }
      );
    });
  }, []);

  async function batteryPct() {
    try {
      const b = await navigator.getBattery?.();
      return b ? Math.round(b.level * 100) : null;
    } catch {
      return null;
    }
  }

  const keepAwake = useCallback(async () => {
    try {
      wakeRef.current = await navigator.wakeLock?.request("screen");
    } catch {
      // ignore
    }
  }, []);

  const showSosPanel = useCallback((status) => {
    setSosPanelOpen(true);
    setSosStatus(status);
    setTimeout(() => {
      sosOutRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
    }, 40);
  }, []);

  const sendLoc = useCallback(async () => {
    if (!sharingRef.current) return;
    const fix = await getFix(20000);
    if (!fix) {
      setNetStatus({ cls: "warn", text: "no location yet" });
      openGeoHelp(geoCodeRef.current || 2);
      return;
    }

    const bat = await batteryPct();
    try {
      const r = await api("/live-share/update", {
        lat: fix.lat,
        lng: fix.lng,
        accuracy: fix.accuracy,
        battery: bat,
      });
      setNetStatus({ cls: "", text: "sending" });
      setLastSent(new Date().toLocaleTimeString());
      setAccuracyText(fix.accuracy != null ? `±${Math.round(fix.accuracy)} m` : "—");
      setBatteryText(bat != null ? `${bat}%` : "n/a");
      if (r.sos) {
        setSosPanelOpen((prev) => {
          if (!prev) setSosStatus("SOS is active.");
          return true;
        });
      }
    } catch (e) {
      if (e.message === "auth") return;
      if (e.status === 404) {
        clearInterval(sendTimerRef.current);
        setSharing(null);
        return;
      }
      setNetStatus({ cls: "bad", text: "no signal — will keep retrying" });
    }
  }, [api, getFix, openGeoHelp]);

  const showActive = useCallback(
    (s) => {
      setSharing(s);
      startGPS();
      keepAwake();
      clearInterval(sendTimerRef.current);
      sendTimerRef.current = setInterval(sendLoc, 15000);
      sendLoc();
      if (s.sos?.active) {
        showSosPanel("SOS is active for this share.");
      }
    },
    [keepAwake, sendLoc, showSosPanel, startGPS]
  );

  const retryPendingSos = useCallback(async () => {
    const pending = readJson(STORAGE_PENDING_SOS_KEY, null);
    if (!pending) {
      clearInterval(retryTimerRef.current);
      return;
    }
    const currentPos = posRef.current;
    if (currentPos && Date.now() - currentPos.at < 60000) {
      pending.lat = currentPos.lat;
      pending.lng = currentPos.lng;
      pending.accuracy = currentPos.accuracy;
    }
    try {
      await api("/live-share/sos", pending);
      removeKey(STORAGE_PENDING_SOS_KEY);
      clearInterval(retryTimerRef.current);
      setSosStatus(
        "Alert delivered ✓ — your contacts have your location. Stay where you are if it is safe."
      );
    } catch {
      // keep trying
    }
  }, [api]);

  useEffect(() => {
    if (!token) {
      alert("Please log in first.");
      navigate("/signin");
      return;
    }

    if (readJson(STORAGE_PENDING_SOS_KEY, null)) {
      retryTimerRef.current = setInterval(retryPendingSos, 10000);
      retryPendingSos();
      showSosPanel("An SOS from earlier is still waiting to be delivered…");
    }

    api("/live-share/me", null, "GET")
      .then((r) => {
        if (r?.share) showActive(r.share);
      })
      .catch(() => {});

    const onOnline = () => {
      sendLoc();
      retryPendingSos();
    };
    const onVisibility = () => {
      if (document.visibilityState === "visible" && sharingRef.current) {
        keepAwake();
      }
    };

    window.addEventListener("online", onOnline);
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      clearInterval(sendTimerRef.current);
      clearInterval(retryTimerRef.current);
      cancelAnimationFrame(holdRafRef.current);
      stopGPS();
      wakeRef.current?.release?.().catch?.(() => {});
      window.removeEventListener("online", onOnline);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [api, keepAwake, navigate, retryPendingSos, sendLoc, showActive, showSosPanel, stopGPS, token]);

  async function handleStartSharing() {
    setStartError("");
    setStarting(true);
    const contactEmails = getContactsList();
    try {
      startGPS();
      const r = await api("/live-share/start", {
        hours: Number(hours),
        label,
        contacts: contactEmails,
        checkinMinutes: Number(checkin) || undefined,
      });
      showActive(r.share);
      if (contactEmails.length && !r.emailed) {
        setStartError(
          "Sharing started. Emails could not be sent from the server — please send the link with the WhatsApp/SMS buttons below."
        );
      }
    } catch (e) {
      if (e.message !== "auth") setStartError(e.message);
    } finally {
      setStarting(false);
    }
  }

  async function handleCopyLink() {
    if (!sharing?.url) return;
    try {
      await navigator.clipboard.writeText(sharing.url);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // ignore
    }
  }

  async function handleStopSharing() {
    if (!confirm("Stop sharing your location? Your contacts will no longer see you.")) {
      return;
    }
    try {
      await api("/live-share/stop");
    } catch {
      // ignore
    }
    clearInterval(sendTimerRef.current);
    stopGPS();
    wakeRef.current?.release?.().catch?.(() => {});
    setSharing(null);
  }

  async function handleCheckinDone() {
    try {
      await api("/live-share/checkin/done");
      setSharing((prev) => (prev ? { ...prev, checkin: null } : prev));
    } catch (e) {
      alert(e.message);
    }
  }

  async function handleExtendCheckin(val) {
    setExtendMinutes(val);
    const m = Number(val);
    if (!m) return;
    try {
      const r = await api("/live-share/checkin", { minutes: m });
      setSharing((prev) => (prev ? { ...prev, checkin: r.checkin } : prev));
    } catch (e) {
      alert(e.message);
    } finally {
      setExtendMinutes("");
    }
  }

  const triggerSos = useCallback(async () => {
    const contactEmails = getContactsList();
    showSosPanel("Getting your exact location…");
    const fix = await getFix(15000);
    if (!fix) {
      setSosStatus(
        "Could not get a GPS fix. Call 112 now or SMS your contact — describe your surroundings."
      );
      return;
    }

    const payload = {
      lat: fix.lat,
      lng: fix.lng,
      accuracy: fix.accuracy,
      battery: await batteryPct(),
      contacts: contactEmails,
      note: "",
    };

    showSosPanel("Sending alert…");
    try {
      const r = await api("/live-share/sos", payload);
      removeKey(STORAGE_PENDING_SOS_KEY);
      setSosStatus(
        r.contacts
          ? r.emailed
            ? `Alert emailed to ${r.contacts} contact(s) with your location. `
            : "Alert recorded, but email could not be sent — use SMS / WhatsApp / call below. "
          : "Alert recorded. You added no contact emails, so use SMS / WhatsApp / call below. "
      );
      if (!sharingRef.current) {
        try {
          const m = await api("/live-share/me", null, "GET");
          if (m?.share) showActive(m.share);
        } catch {
          // ignore
        }
      }
    } catch (e) {
      if (e.message === "auth") return;
      writeJson(STORAGE_PENDING_SOS_KEY, payload);
      setSosStatus(
        "No signal — the alert is saved and will be sent automatically the moment you're back online. Call 112 or send the SMS below now (SMS works with weak signal)."
      );
      clearInterval(retryTimerRef.current);
      retryTimerRef.current = setInterval(retryPendingSos, 10000);
    }
  }, [api, getContactsList, getFix, retryPendingSos, showActive, showSosPanel]);

  function holdTick() {
    if (!holdingRef.current) return;
    const pct = Math.min(1, (performance.now() - holdStartRef.current) / 2000);
    setSosFillPct(pct * 100);
    if (pct >= 1) {
      holdingRef.current = false;
      setSosFillPct(0);
      navigator.vibrate?.(200);
      triggerSos();
      return;
    }
    holdRafRef.current = requestAnimationFrame(holdTick);
  }

  function handleHoldStart(e) {
    e.preventDefault();
    startGPS();
    holdingRef.current = true;
    holdStartRef.current = performance.now();
    holdRafRef.current = requestAnimationFrame(holdTick);
  }

  function handleHoldCancel() {
    holdingRef.current = false;
    cancelAnimationFrame(holdRafRef.current);
    setSosFillPct(0);
  }

  function handleManualGeo() {
    const v = prompt(
      "Paste coordinates as  latitude, longitude  (in Google Maps right-click a point and click the numbers to copy).\nExample: 32.0100, 77.3100"
    );
    if (!v) return;
    const m = v.match(/(-?\d+(?:\.\d+)?)\s*[, ]\s*(-?\d+(?:\.\d+)?)/);
    if (!m || Math.abs(+m[1]) > 90 || Math.abs(+m[2]) > 180) {
      alert("Could not read those coordinates.");
      return;
    }
    posRef.current = { lat: +m[1], lng: +m[2], accuracy: null, at: Date.now() };
    setGeoHelp(null);
    if (sharingRef.current) sendLoc();
  }

  async function handleSafeCancel() {
    removeKey(STORAGE_PENDING_SOS_KEY);
    clearInterval(retryTimerRef.current);
    try {
      await api("/live-share/sos/cancel");
    } catch {
      // ignore
    }
    setSosPanelOpen(false);
  }

  const shareUrl = sharing?.url || "";
  const isLocalUrl = shareUrl
    ? /^(localhost|127\.|192\.168\.|10\.)/.test(new URL(shareUrl).hostname)
    : false;
  const shareText = encodeURIComponent("Follow my live location: " + shareUrl);

  const cleanPhone = phone.trim();
  const where = posRef.current
    ? `https://www.google.com/maps?q=${posRef.current.lat},${posRef.current.lng}`
    : "(location unavailable)";
  const sosMsg = encodeURIComponent(
    `SOS! I need help. My location: ${where}${shareUrl ? "  Live: " + shareUrl : ""}`
  );
  const phoneDigits = cleanPhone.replace(/\D/g, "");
  const waPhone = phoneDigits.length === 10 ? "91" + phoneDigits : phoneDigits;

  return (
    <div className="safety-page">
      <PageHero
        title="🛡️ Trip Safety"
        subtitle="Share your live location with people you trust, hold a button for SOS, and set a check-in timer that alerts them if you go quiet."
        icons={[]}
      />

      <main className="safety-wrap">
        {geoHelp && (
          <section className="safety-card safety-geo-help">
            <h2>📍 We can&apos;t read your location yet</h2>
            <p>{geoHelp.msg}</p>
            <ul className="safety-geo-tips">
              {geoHelp.tips.map((t, i) => (
                <li key={i}>{t}</li>
              ))}
            </ul>
            <div className="safety-row">
              <button
                type="button"
                className="safety-btn ghost"
                onClick={() => {
                  lowAccRef.current = false;
                  stopGPS();
                  startGPS();
                  sendLoc();
                }}
              >
                Try again
              </button>
              <button
                type="button"
                className="safety-btn ghost"
                onClick={handleManualGeo}
              >
                Send a test location instead
              </button>
            </div>
            <p className="safety-note">
              Phones with GPS work best. The test location option is for trying the
              feature on a laptop.
            </p>
          </section>
        )}

        <section className="safety-card safety-sos-card">
          <h2>🚨 Emergency SOS</h2>
          <button
            type="button"
            className="safety-sos-btn"
            aria-label="Hold for two seconds to send SOS"
            onPointerDown={handleHoldStart}
            onPointerUp={handleHoldCancel}
            onPointerLeave={handleHoldCancel}
            onPointerCancel={handleHoldCancel}
            onKeyDown={(e) => {
              if ((e.key === "Enter" || e.key === " ") && !holdingRef.current) {
                handleHoldStart(e);
              }
            }}
            onKeyUp={handleHoldCancel}
          >
            <div
              className="safety-sos-fill"
              style={{ height: `${sosFillPct}%` }}
            />
            <span className="safety-sos-label">
              SOS<small>hold 2 seconds</small>
            </span>
          </button>
          <p className="safety-note">
            Sends your exact location to your contacts and opens one-tap calling.
            Hold, don&apos;t tap, so it can&apos;t fire by accident.
          </p>

          {sosPanelOpen && (
            <div className="safety-sos-out">
              <h3>SOS triggered</h3>
              <p>{sosStatus}</p>
              <div className="safety-row">
                <a className="safety-btn safety-call-btn" href="tel:112">
                  📞 Call 112
                </a>
                <a
                  className="safety-btn ghost"
                  href={`sms:${cleanPhone}?&body=${sosMsg}`}
                >
                  ✉️ SMS contact
                </a>
                <a
                  className="safety-btn ghost"
                  href={`https://wa.me/${waPhone}?text=${sosMsg}`}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  WhatsApp contact
                </a>
                <button
                  type="button"
                  className="safety-btn ghost"
                  onClick={handleSafeCancel}
                >
                  I&apos;m safe — cancel SOS
                </button>
              </div>
              <p className="safety-note">
                With weak signal, a plain SMS or call often goes through when mobile
                data doesn&apos;t. If you&apos;re hurt, stay where you are and keep
                this phone charged.
              </p>
            </div>
          )}
        </section>

        <section className="safety-card">
          <h2>👥 Who should be told?</h2>
          <div className="safety-two">
            <div>
              <label htmlFor="safety-c1">Contact email 1</label>
              <input
                id="safety-c1"
                type="email"
                placeholder="parent@example.com"
                value={c1}
                onChange={(e) => setC1(e.target.value)}
              />
            </div>
            <div>
              <label htmlFor="safety-c2">Contact email 2</label>
              <input
                id="safety-c2"
                type="email"
                placeholder="friend@example.com"
                value={c2}
                onChange={(e) => setC2(e.target.value)}
              />
            </div>
          </div>
          <div className="safety-two">
            <div>
              <label htmlFor="safety-c3">Contact email 3</label>
              <input
                id="safety-c3"
                type="email"
                value={c3}
                onChange={(e) => setC3(e.target.value)}
              />
            </div>
            <div>
              <label htmlFor="safety-phone">
                Emergency contact phone (for SMS/WhatsApp)
              </label>
              <input
                id="safety-phone"
                type="tel"
                placeholder="+91 98xxxxxxxx"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />
            </div>
          </div>
          <p className="safety-note">
            Emails are sent when you start sharing and if you press SOS or miss a
            check-in. They&apos;re saved on this device only, and only if you keep
            the box ticked:{" "}
            <label className="safety-inline-label">
              <input
                type="checkbox"
                checked={remember}
                onChange={(e) => setRemember(e.target.checked)}
              />{" "}
              remember
            </label>
          </p>
        </section>

        {!sharing ? (
          <section className="safety-card">
            <h2>📍 Share my live location</h2>
            <div className="safety-two">
              <div>
                <label htmlFor="safety-label">Trip name (optional)</label>
                <input
                  id="safety-label"
                  maxLength={80}
                  placeholder="e.g. Kasol camping"
                  value={label}
                  onChange={(e) => setLabel(e.target.value)}
                />
              </div>
              <div>
                <label htmlFor="safety-hours">Share for</label>
                <select
                  id="safety-hours"
                  value={hours}
                  onChange={(e) => setHours(e.target.value)}
                >
                  <option value="2">2 hours</option>
                  <option value="6">6 hours</option>
                  <option value="12">12 hours</option>
                  <option value="24">24 hours</option>
                  <option value="48">2 days</option>
                </select>
              </div>
            </div>
            <label htmlFor="safety-checkin">Check-in timer</label>
            <select
              id="safety-checkin"
              value={checkin}
              onChange={(e) => setCheckin(e.target.value)}
            >
              <option value="0">None</option>
              <option value="60">Alert contacts if I&apos;m not back in 1 hour</option>
              <option value="120">… 2 hours</option>
              <option value="240">… 4 hours</option>
              <option value="480">… 8 hours</option>
              <option value="720">… 12 hours</option>
            </select>
            <div className="safety-row">
              <button
                type="button"
                className="safety-btn"
                disabled={starting}
                onClick={handleStartSharing}
              >
                {starting ? "Starting..." : "Start sharing"}
              </button>
            </div>
            <p className="safety-note">
              Your browser will ask for location permission. Anyone with the link
              can see where you are until it expires or you stop. You can stop any
              time.
            </p>
            {startError && <div className="safety-err">{startError}</div>}
          </section>
        ) : (
          <section className="safety-card">
            <h2>
              📡 Sharing live{" "}
              <span className={`safety-pill ${netStatus.cls}`}>
                {netStatus.text}
              </span>
            </h2>
            <div className="safety-stat">
              <span>Last sent</span>
              <b>{lastSent}</b>
            </div>
            <div className="safety-stat">
              <span>Accuracy</span>
              <b>{accuracyText}</b>
            </div>
            <div className="safety-stat">
              <span>Battery</span>
              <b>{batteryText}</b>
            </div>
            <div className="safety-stat">
              <span>Link expires</span>
              <b>{new Date(sharing.expiresAt).toLocaleString()}</b>
            </div>
            {sharing.checkin && (
              <div className="safety-stat">
                <span>Check-in due</span>
                <b>{new Date(sharing.checkin.dueAt).toLocaleString()}</b>
              </div>
            )}

            <label htmlFor="safety-link">Link for your contacts</label>
            <div className="safety-linkbox">
              <input id="safety-link" readOnly value={shareUrl} />
              <button
                type="button"
                className="safety-btn ghost"
                onClick={handleCopyLink}
              >
                {copied ? "Copied ✓" : "Copy"}
              </button>
            </div>

            {isLocalUrl && (
              <p className="safety-note safety-local-warn">
                ⚠️ This link starts with <b>localhost</b>, so it only opens on this
                computer. Contacts on other devices need your deployed site address
                (set <code>PUBLIC_URL</code> on the server).
              </p>
            )}

            <div className="safety-row">
              <a
                className="safety-btn ghost"
                href={`https://wa.me/?text=${shareText}`}
                target="_blank"
                rel="noopener noreferrer"
              >
                Share on WhatsApp
              </a>
              <a className="safety-btn ghost" href={`sms:?&body=${shareText}`}>
                Share by SMS
              </a>
            </div>

            <div className="safety-row">
              <button
                type="button"
                className="safety-btn"
                onClick={handleCheckinDone}
              >
                ✅ I&apos;m back safe (clear timer)
              </button>
              <select
                className="safety-extend"
                value={extendMinutes}
                onChange={(e) => handleExtendCheckin(e.target.value)}
              >
                <option value="">Set / extend timer…</option>
                <option value="60">1 hour</option>
                <option value="120">2 hours</option>
                <option value="240">4 hours</option>
                <option value="480">8 hours</option>
              </select>
              <button
                type="button"
                className="safety-btn danger"
                onClick={handleStopSharing}
              >
                Stop sharing
              </button>
            </div>
            <p className="safety-note">
              ⚠️ Keep this page open — phones pause web pages in the background. The
              screen is kept awake while sharing, which uses battery. If you lose
              signal, your last position stays visible and updates resume
              automatically when you&apos;re back in coverage.
            </p>
          </section>
        )}

        <p className="safety-note safety-footer-note">
          TravelBuddy safety tools help your people find you faster — they
          don&apos;t replace emergency services. Call <b>112</b> in India, tell
          someone your route, and carry a power bank.
        </p>
      </main>
    </div>
  );
}
