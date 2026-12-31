import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import PageHero from "../components/pagehero";
import "../styles/Blogs.css";

const BASE_URL =
  import.meta.env.VITE_API_URL ||
  (window.location.hostname === "localhost"
    ? ""
    : "https://travelbuddy-hluu.onrender.com");

const BLOG_IMAGES = [
  "https://images.unsplash.com/photo-1515378791036-0648a3ef77b2?auto=format&fit=crop&w=1200&q=60",
  "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=60",
  "https://images.unsplash.com/photo-1497493292307-31c376b6e479?auto=format&fit=crop&w=1200&q=60",
  "https://images.unsplash.com/photo-1470770903676-69b98201ea1c?auto=format&fit=crop&w=1200&q=60",
  "https://images.unsplash.com/photo-1513682121497-80211f36a8f1?auto=format&fit=crop&w=1200&q=60",
  "https://images.unsplash.com/photo-1498887960847-5c0b3d962a6f?auto=format&fit=crop&w=1200&q=60",
  "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1200&q=60",
];

function readStoredUser() {
  try {
    return JSON.parse(localStorage.getItem("user") || "null");
  } catch {
    return null;
  }
}

export default function BlogsPage() {
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    let active = true;
    const user = readStoredUser();
    const token = localStorage.getItem("token");

    if (!user?.email) {
      setErrorMsg("Please log in to view your blogs.");
      setLoading(false);
      return;
    }

    const endpoint = `${BASE_URL}/api/blogs/${encodeURIComponent(user.email)}`;

    fetch(endpoint, {
      method: "GET",
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    })
      .then(async (res) => {
        const text = await res.text();
        if (!res.ok) {
          throw new Error(`HTTP ${res.status}`);
        }
        try {
          return JSON.parse(text);
        } catch {
          throw new Error(`Non-JSON HTTP ${res.status}`);
        }
      })
      .then((data) => {
        if (!active) return;
        const list = Array.isArray(data)
          ? data
          : Array.isArray(data?.blogs)
            ? data.blogs
            : [];
        setBlogs(list.slice().reverse());
      })
      .catch((err) => {
        console.error("Error loading blogs:", err);
        if (active) {
          setErrorMsg("Error loading blogs. Try again later.");
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="tb-blogs-page">
      <PageHero
        title="My Blogs"
        subtitle="Read, share, and relive your travel stories ✍️"
        icons={[]}
      />

      <main className="tb-blogs-content">
        {loading && <div className="tb-blogs-loader">Loading your blogs...</div>}

        {!loading && errorMsg && (
          <div className="tb-blogs-error">{errorMsg}</div>
        )}

        {!loading && !errorMsg && blogs.length === 0 && (
          <div className="tb-blogs-empty">
            No blogs yet. Start writing your first one today!
          </div>
        )}

        {!loading && !errorMsg && blogs.length > 0 && (
          <div className="tb-blogs-grid" aria-live="polite">
            {blogs.map((blog, idx) => {
              const img =
                (Array.isArray(blog.image) ? blog.image[0] : blog.image) ||
                BLOG_IMAGES[idx % BLOG_IMAGES.length];
              const title = blog.title || "Untitled Blog";
              const rawContent = blog.content || "No content available.";
              const content =
                rawContent.length > 140
                  ? `${rawContent.slice(0, 140)}...`
                  : rawContent;
              const date = blog.date || blog.createdAt || "—";

              return (
                <article className="tb-blog-card" key={blog._id || idx}>
                  <img src={img} alt={title} />
                  <div className="tb-blog-content">
                    <h3>{title}</h3>
                    <p>{content}</p>
                    <div className="tb-blog-date">🗓️ {String(date)}</div>
                    <span className="tb-blog-tag">Blog #{idx + 1}</span>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        <div className="tb-blogs-footer-cta">
          <Link to="/profile" className="tb-blogs-back-btn">
            ← Back to Profile
          </Link>
        </div>
      </main>
    </div>
  );
}
