import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import "../styles/Track.css";

const LEAFLET_CSS_URL =
  "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.css";
const LEAFLET_JS_URL =
  "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.js";

function formatAgo(ms) {
  const sec = Math.max(0, Math.round(ms / 1000));
  if (sec < 60) return `${sec} sec ago`;
  if (sec < 3600) return `${Math.round(sec / 60)} min ago`;
  const hrs = Math.floor(sec / 3600);
  const mins = Math.round((sec % 3600) / 60);
  return `${hrs} h ${mins} min ago`;
}

function loadLeaflet() {
  if (window.L) return Promise.resolve(window.L);

  if (!document.querySelector('link[data-leaflet="true"]')) {
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = LEAFLET_CSS_URL;
    link.dataset.leaflet = "true";
    document.head.appendChild(link);
  }

  return new Promise((resolve, reject) => {
    const existing = document.querySelector('script[data-leaflet="true"]');
    if (existing) {
      existing.addEventListener("load", () => resolve(window.L), { once: true });
      existing.addEventListener("error", reject, { once: true });
      return;
    }
    const script = document.createElement("script");
    script.src = LEAFLET_JS_URL;
    script.async = true;
    script.dataset.leaflet = "true";
    script.onload = () => resolve(window.L);
    script.onerror = reject;
    document.body.appendChild(script);
  });
}

export default function TrackPage() {
  const [searchParams] = useSearchParams();
  const token = useMemo(() => searchParams.get("t") || "", [searchParams]);
  const isValidToken = /^[a-f0-9]{32}$/.test(token);

  const [data, setData] = useState(null);
  const [errorMsg, setErrorMsg] = useState(
    isValidToken ? "" : "This link is not valid."
  );
  const [chip, setChip] = useState({
    text: isValidToken ? "Loading…" : "Ended",
    cls: isValidToken ? "" : "ended",
  });
  const [banner, setBanner] = useState({ cls: "", text: "" });
  const [leafletReady, setLeafletReady] = useState(Boolean(window.L));

  const mapContainerRef = useRef(null);
  const mapRef = useRef(null);
  const markerRef = useRef(null);
  const trailRef = useRef(null);
  const firstFitRef = useRef(true);

  useEffect(() => {
    let referrerMeta = document.querySelector('meta[name="referrer"]');
    const createdMeta = !referrerMeta;
    const prevContent = referrerMeta?.getAttribute("content") || "";
    if (!referrerMeta) {
      referrerMeta = document.createElement("meta");
      referrerMeta.name = "referrer";
      document.head.appendChild(referrerMeta);
    }
    referrerMeta.setAttribute("content", "origin");

    return () => {
      if (createdMeta) {
        referrerMeta.remove();
      } else {
        referrerMeta.setAttribute("content", prevContent);
      }
    };
  }, []);

  useEffect(() => {
    let active = true;
    loadLeaflet()
      .then(() => {
        if (active) setLeafletReady(true);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const fail = useCallback((text) => {
    setErrorMsg(text);
    setChip({ text: "Ended", cls: "ended" });
    setBanner({ cls: "", text: "" });
  }, []);

  const poll = useCallback(async () => {
    if (!isValidToken) return;
    try {
      const res = await fetch(`/api/track/${encodeURIComponent(token)}`, {
        cache: "no-store",
      });
      if (res.status === 404) {
        fail("This link is not valid.");
        return;
      }
      if (res.status === 429) return;

      const d = await res.json();
      if (!d?.success) return;

      if (d.ended) {
        fail(`${d.name || "This person"} stopped sharing, or the link expired.`);
        return;
      }

      setErrorMsg("");
      setData(d);

      const displayName = d.name || "Live location";
      document.title = `${displayName} · Live location`;

      if (d.sos) {
        const noteText = d.sos.note ? ` — “${d.sos.note}”` : "";
        setBanner({
          cls: "sos",
          text: `🚨 SOS pressed ${formatAgo(Date.now() - new Date(d.sos.at))}${noteText}. Try calling them now.`,
        });
        setChip({ text: "SOS", cls: "sos" });
      } else if (d.checkin?.overdue) {
        setBanner({
          cls: "warn",
          text: `⚠️ ${displayName} missed their check-in time. Try calling them.`,
        });
        setChip({ text: "Overdue", cls: "stale" });
      } else if (d.stale) {
        setChip({
          text: d.last ? "No recent update" : "Waiting for location",
          cls: "stale",
        });
        if (!d.last) {
          setBanner({
            cls: "warn",
            text: `No location received yet. ${displayName} needs to keep the TravelBuddy Safety page open and allow location access. This page updates by itself every 10 seconds.`,
          });
        } else {
          setBanner({ cls: "", text: "" });
        }
      } else {
        setBanner({ cls: "", text: "" });
        setChip({ text: "Live", cls: "" });
      }
    } catch {
      // offline: keep showing last data
    }
  }, [fail, isValidToken, token]);

  useEffect(() => {
    mapRef.current = null;
    markerRef.current = null;
    trailRef.current = null;
    firstFitRef.current = true;

    if (!isValidToken) {
      fail("This link is not valid.");
      return;
    }

    poll();
    const timer = setInterval(poll, 10000);
    return () => {
      clearInterval(timer);
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
  }, [fail, isValidToken, poll]);

  useEffect(() => {
    if (!leafletReady || !window.L || !data?.last || errorMsg || !mapContainerRef.current) {
      return;
    }

    const L = window.L;
    const pos = [data.last.lat, data.last.lng];

    if (!mapRef.current) {
      mapRef.current = L.map(mapContainerRef.current).setView(pos, 15);
      L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 19,
        attribution: "© OpenStreetMap",
      }).addTo(mapRef.current);
    }

    if (markerRef.current) {
      markerRef.current.setLatLng(pos);
    } else {
      markerRef.current = L.marker(pos).addTo(mapRef.current);
    }

    if (trailRef.current) {
      trailRef.current.remove();
      trailRef.current = null;
    }
    if (Array.isArray(data.trail) && data.trail.length > 1) {
      trailRef.current = L.polyline(data.trail, {
        color: "#00BFA6",
        weight: 4,
      }).addTo(mapRef.current);
    }

    if (firstFitRef.current) {
      mapRef.current.setView(pos, 15);
      firstFitRef.current = false;
    }
  }, [data, errorMsg, leafletReady]);

  const titleText = data
    ? `${data.name}${data.label ? ` · ${data.label}` : ""}`
    : "Live location";

  const seenText = data?.last
    ? formatAgo(Date.now() - new Date(data.last.at))
    : "—";
  const accText =
    data?.last?.acc != null ? `±${data.last.acc} m` : "—";
  const batText =
    data?.last?.battery != null ? `${data.last.battery}%` : "—";
  const gmapsHref = data?.last
    ? `https://www.google.com/maps?q=${data.last.lat},${data.last.lng}`
    : "#";

  return (
    <div className="tb-track-page">
      <header className="tb-track-header">
        <b>{titleText}</b>
        <span className={`tb-track-chip ${chip.cls}`}>{chip.text}</span>
      </header>

      {banner.text && (
        <div className={`tb-track-banner ${banner.cls}`}>{banner.text}</div>
      )}

      {errorMsg ? (
        <div className="tb-track-msg">{errorMsg}</div>
      ) : (
        <>
          <div ref={mapContainerRef} className="tb-track-map" />
          <div className="tb-track-panel">
            <div className="tb-track-row">
              <span>Last update</span>
              <b>{seenText}</b>
            </div>
            <div className="tb-track-row">
              <span>Accuracy</span>
              <b>{accText}</b>
            </div>
            <div className="tb-track-row">
              <span>Battery</span>
              <b>{batText}</b>
            </div>
            {data?.checkin && (
              <div className="tb-track-row">
                <span>Check-in due</span>
                <b>{new Date(data.checkin.dueAt).toLocaleString()}</b>
              </div>
            )}
            <div className="tb-track-actions">
              <a
                className="tb-track-btn"
                href={gmapsHref}
                target="_blank"
                rel="noopener noreferrer"
              >
                Open in Google Maps
              </a>
              <a className="tb-track-btn red" href="tel:112">
                Call 112
              </a>
            </div>
            <p className="tb-track-note">
              No updates for a while can simply mean no mobile signal (hills,
              forests). If you are worried and cannot reach them, call 112 and
              share the location above.
            </p>
          </div>
        </>
      )}
    </div>
  );
}
