import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import PageHero from "../components/PageHero";
import "../styles/Blog.css";

const BASE_URL =
  import.meta.env.VITE_API_URL ||
  (window.location.hostname === "localhost"
    ? ""
    : "https://travelbuddy-hluu.onrender.com");

const SOCKET_URL =
  window.location.hostname === "localhost"
    ? "http://localhost:5001"
    : "https://travelbuddy-hluu.onrender.com";

const CACHE_KEY = "tb_community_cache_v1";
const CACHE_TTL_MS = 120_000;
const FETCH_TIMEOUT_MS = 12_000;

const DEMO_BLOGS = [
  {
    _id: "demo1",
    title: "Backpacking Europe",
    content: "Paris, Rome & Amsterdam in one trip.",
    image: ["https://images.unsplash.com/photo-1526778548025-fa2f459cd5c1"],
    author: "Demo User",
    createdAt: new Date().toISOString(),
    destination: "Europe",
  },
];

function readStoredUser() {
  try {
    return JSON.parse(localStorage.getItem("user") || "null");
  } catch {
    return null;
  }
}

function readCache() {
  try {
    const raw = JSON.parse(sessionStorage.getItem(CACHE_KEY) || "null");
    if (!raw || Date.now() - raw.ts > CACHE_TTL_MS) return null;
    return raw;
  } catch {
    return null;
  }
}

function writeCache(blogs, photos) {
  try {
    sessionStorage.setItem(
      CACHE_KEY,
      JSON.stringify({ ts: Date.now(), blogs, photos })
    );
  } catch {
    // ignore quota errors
  }
}

function compressImageToDataUrl(file, maxWidth = 1280, quality = 0.82) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(file);

    img.onload = () => {
      URL.revokeObjectURL(url);
      const scale = img.width > maxWidth ? maxWidth / img.width : 1;
      const canvas = document.createElement("canvas");
      canvas.width = Math.round(img.width * scale);
      canvas.height = Math.round(img.height * scale);
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        reject(new Error("Canvas unavailable"));
        return;
      }
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      resolve(canvas.toDataURL("image/jpeg", quality));
    };

    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Image load failed"));
    };

    img.src = url;
  });
}

function stripHtml(html = "") {
  if (typeof document === "undefined") return String(html);
  const div = document.createElement("div");
  div.innerHTML = html;
  return div.textContent || div.innerText || "";
}

function niceDate(iso) {
  if (!iso) return "";
  const parsed = new Date(iso);
  return Number.isNaN(parsed.getTime()) ? String(iso) : parsed.toLocaleString();
}

function dedupeById(items, incoming) {
  const seen = new Set();
  const out = [];
  for (const item of [incoming, ...items]) {
    if (!item) continue;
    const key = item._id || `${item.title || ""}-${item.createdAt || ""}`;
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(item);
  }
  return out;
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

async function fetchJsonSafe(path, signal) {
  const token = localStorage.getItem("token");
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);

  const onAbort = () => controller.abort();
  signal?.addEventListener("abort", onAbort, { once: true });

  try {
    const res = await fetch(`${BASE_URL}${path}`, {
      signal: controller.signal,
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } finally {
    clearTimeout(timer);
    signal?.removeEventListener("abort", onAbort);
  }
}

export default function BlogPage() {
  const navigate = useNavigate();
  const cached = readCache();

  const [tab, setTab] = useState("blogs");
  const [blogs, setBlogs] = useState(() => cached?.blogs || []);
  const [photos, setPhotos] = useState(() => cached?.photos || []);
  const [loading, setLoading] = useState(() => !cached);
  const [uploading, setUploading] = useState(false);
  const [statusMsg, setStatusMsg] = useState("");

  const fileInputRef = useRef(null);
  const socketRef = useRef(null);

  const loadCommunity = useCallback(async (signal) => {
    try {
      const [blogData, photoData] = await Promise.all([
        fetchJsonSafe("/api/all-blogs", signal).catch(() => ({ blogs: [] })),
        fetchJsonSafe("/api/all-photos", signal).catch(() => ({ photos: [] })),
      ]);

      if (signal?.aborted) return;

      const fetchedBlogs = Array.isArray(blogData?.blogs) ? blogData.blogs : [];
      const fetchedPhotos = Array.isArray(photoData?.photos)
        ? photoData.photos
        : [];

      const nextBlogs = fetchedBlogs.length > 0 ? fetchedBlogs : DEMO_BLOGS;
      setBlogs(nextBlogs);
      setPhotos(fetchedPhotos);
      writeCache(nextBlogs, fetchedPhotos);
    } finally {
      if (!signal?.aborted) setLoading(false);
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    loadCommunity(controller.signal);

    let mounted = true;
    const socketTimer = setTimeout(() => {
      loadSocketIoClient()
        .then((ioFn) => {
          if (!mounted || !ioFn) return;
          const socket = ioFn(SOCKET_URL, {
            transports: ["websocket", "polling"],
          });
          socketRef.current = socket;

          socket.on("new-blog", (blog) => {
            if (!blog) return;
            setBlogs((prev) =>
              dedupeById(
                prev.filter((item) => item._id !== "demo1"),
                blog
              )
            );
          });

          socket.on("new-photo", (photo) => {
            if (!photo) return;
            setPhotos((prev) => dedupeById(prev, photo));
          });
        })
        .catch(() => {
          // Real-time updates unavailable
        });
    }, 600);

    return () => {
      mounted = false;
      clearTimeout(socketTimer);
      controller.abort();
      socketRef.current?.disconnect?.();
      socketRef.current = null;
    };
  }, [loadCommunity]);

  function handleWriteClick() {
    const user = readStoredUser();
    if (!user) {
      setStatusMsg("Please log in first to write a blog.");
      return;
    }
    navigate("/write-blog");
  }

  function handleUploadClick() {
    const user = readStoredUser();
    if (!user) {
      setStatusMsg("Please log in first to upload a photo.");
      return;
    }
    fileInputRef.current?.click();
  }

  async function handlePhotoChange(e) {
    const file = e.target.files?.[0];
    if (!file) return;

    const user = readStoredUser();
    const token = localStorage.getItem("token");
    setUploading(true);
    setStatusMsg("");

    try {
      const compressedDataUrl = await compressImageToDataUrl(file);
      const payload = {
        image: compressedDataUrl,
        author: user?.firstName || "User",
        authorEmail: user?.email,
      };

      const res = await fetch(`${BASE_URL}/api/add-photo`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify(payload),
      });
      const data = await res.json();

      if (data?.success && data.photo) {
        setPhotos((prev) => dedupeById(prev, data.photo));
        setTab("photos");
        setStatusMsg("Photo uploaded!");
      } else {
        setStatusMsg(data?.message || "Could not upload photo.");
      }
    } catch (err) {
      console.error("Error uploading photo:", err);
      setStatusMsg("Could not upload photo.");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  }

  return (
    <div className="tb-community-page">
      <PageHero
        title="TravelBuddy Community"
        subtitle="Latest travel blogs and photos from users like you"
        icons={["✍️", "📸", "🌍", "🎒"]}
      />

      <div className="tb-switch-wrap">
        <button
          type="button"
          className={`tb-seg-btn ${tab === "blogs" ? "active" : ""}`}
          onClick={() => setTab("blogs")}
        >
          📝 Blogs
        </button>
        <button
          type="button"
          className={`tb-seg-btn ${tab === "photos" ? "active" : ""}`}
          onClick={() => setTab("photos")}
        >
          📸 Photos
        </button>
      </div>

      <main className="tb-community-container">
        <div className="tb-top-actions">
          <button
            type="button"
            className="tb-write-btn"
            onClick={handleWriteClick}
          >
            ✍️ Write Blog
          </button>

          <div>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              hidden
              onChange={handlePhotoChange}
            />
            <button
              type="button"
              className="tb-upload-btn"
              disabled={uploading}
              onClick={handleUploadClick}
            >
              {uploading ? "Uploading..." : "📤 Upload Photo"}
            </button>
          </div>
        </div>

        {statusMsg && <div className="tb-community-status">{statusMsg}</div>}
        {loading && <div className="tb-community-status">Loading community...</div>}

        {!loading && tab === "blogs" && (
          <section className="tb-blog-grid" aria-live="polite">
            {blogs.map((b, idx) => {
              const img = Array.isArray(b.image) ? b.image[0] : b.image;
              const excerpt = stripHtml(b.content).slice(0, 180);

              return (
                <article className="tb-blog-card" key={b._id || idx}>
                  {img && (
                    <img
                      className="tb-blog-thumb"
                      src={img}
                      alt={b.title || "Blog"}
                      loading="lazy"
                      decoding="async"
                    />
                  )}
                  <div className="tb-blog-body">
                    <h3>{b.title || "Untitled Blog"}</h3>
                    {b.destination && (
                      <div className="tb-blog-meta">📍 {b.destination}</div>
                    )}
                    <div className="tb-blog-meta">
                      ✍️ {b.author || "Traveller"} • {niceDate(b.createdAt)}
                    </div>
                    <div className="tb-blog-desc">{excerpt}...</div>
                    <Link
                      className="tb-blog-read-more"
                      to={`/blog-view?id=${encodeURIComponent(b._id || "")}`}
                    >
                      Read full
                    </Link>
                  </div>
                </article>
              );
            })}
          </section>
        )}

        {!loading && tab === "photos" && (
          <section className="tb-photo-grid" aria-live="polite">
            {photos.map((p, idx) => (
              <div className="tb-photo-card" key={p._id || idx}>
                <img
                  src={p.image}
                  alt={`Uploaded by ${p.author || "Traveller"}`}
                  loading="lazy"
                  decoding="async"
                />
                <div className="tb-photo-caption">📸 {p.author || "Traveller"}</div>
              </div>
            ))}
          </section>
        )}
      </main>
    </div>
  );
}
