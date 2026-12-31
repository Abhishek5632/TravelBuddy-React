import { Link } from "react-router-dom";

function stripHtml(html = "") {
  return String(html).replace(/<[^>]*>/g, "");
}

export default function BlogCard({ blog, fallbackImage, indexLabel, isCommunity = false }) {
  const img = Array.isArray(blog.image)
    ? blog.image[0] || fallbackImage
    : blog.image || fallbackImage;

  const title = blog.title || "Untitled Blog";
  const plainText = stripHtml(blog.content || "No content available.");
  const excerpt =
    plainText.length > (isCommunity ? 180 : 140)
      ? `${plainText.slice(0, isCommunity ? 180 : 140)}...`
      : plainText;

  const dateText = blog.createdAt
    ? new Date(blog.createdAt).toLocaleDateString()
    : blog.date || new Date().toLocaleDateString();

  return (
    <article className="tb-blog-card">
      {img && <img src={img} alt={title} className="tb-blog-thumb" />}
      <div className="tb-blog-body">
        <h3>{title}</h3>
        {blog.destination && <div className="tb-blog-meta">📍 {blog.destination}</div>}
        <div className="tb-blog-meta">
          {isCommunity ? `✍️ ${blog.author || "Traveler"} • ${dateText}` : `🗓️ ${dateText}`}
        </div>
        <p className="tb-blog-excerpt">{excerpt}</p>

        {isCommunity ? (
          <Link className="tb-blog-link" to={`/blog-view?id=${blog._id}`}>
            Read full →
          </Link>
        ) : (
          indexLabel && <span className="tb-blog-tag">{indexLabel}</span>
        )}
      </div>
    </article>
  );
}
