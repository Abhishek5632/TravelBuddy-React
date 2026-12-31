import { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import PageHero from "../components/pagehero";
import "../styles/Blogs.css";

function toBase64(file) {
  return new Promise((res, rej) => {
    const r = new FileReader();
    r.onload = () => res(r.result);
    r.onerror = rej;
    r.readAsDataURL(file);
  });
}

export default function WriteBlogPage() {
  const navigate = useNavigate();
  const editorRef = useRef(null);

  const [title, setTitle] = useState("");
  const [destination, setDestination] = useState("");
  const [images, setImages] = useState([]);
  const [submitting, setSubmitting] = useState(false);

  const user = JSON.parse(localStorage.getItem("user") || "null");

  function format(cmd) {
    document.execCommand(cmd, false, null);
    editorRef.current?.focus();
  }

  async function handleImagesChange(e) {
    const files = Array.from(e.target.files || []);
    const encoded = await Promise.all(files.map(toBase64));
    setImages(encoded);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!user?.email) {
      alert("Please login first.");
      navigate("/login");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/add-blog", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          content: editorRef.current?.innerHTML || "",
          destination,
          image: images,
          author: user.firstName || "Traveler",
          authorEmail: user.email,
        }),
      });
      const data = await res.json();
      if (data.success) {
        navigate("/blog");
      } else {
        alert(data.message || "Could not publish blog.");
      }
    } catch {
      alert("Error publishing blog.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <>
      <PageHero
        title="Write a Blog"
        subtitle="Share your travel story with the world 🌍"
        icons={[]}
      />

      <section className="tb-blogs-container tb-narrow">
        <form className="tb-blog-form" onSubmit={handleSubmit}>
          <h2 className="tb-form-heading">Create Your Blog</h2>

          <input
            type="text"
            placeholder="Enter Blog Title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />

          <div className="tb-toolbar">
            <button type="button" onClick={() => format("bold")}><b>B</b></button>
            <button type="button" onClick={() => format("italic")}><i>I</i></button>
            <button type="button" onClick={() => format("underline")}><u>U</u></button>
            <button type="button" onClick={() => format("insertUnorderedList")}>• List</button>
            <button type="button" onClick={() => format("insertOrderedList")}>1. List</button>
          </div>

          <div ref={editorRef} className="tb-editor-box" contentEditable />

          <label>Upload Image(s)</label>
          <input type="file" accept="image/*" multiple onChange={handleImagesChange} />

          <input
            type="text"
            placeholder="Destination (e.g. Goa)"
            value={destination}
            onChange={(e) => setDestination(e.target.value)}
            required
          />

          <button type="submit" className="tb-submit-btn" disabled={submitting}>
            {submitting ? "Publishing..." : "Publish Blog"}
          </button>
        </form>
      </section>
    </>
  );
}
