import { useState, useEffect } from "react";
import Navbar from "../components/Navbar";
import PageHero from "../components/pagehero";
import "../styles/AboutPage.css";

import Footer from "../components/footer";


const FEATURES = [
  {
    title: "🧭 Find Travel Companions",
    description: "Meet travelers who share your interests and journey routes.",
  },
  {
    title: "📍 Explore Destinations",
    description: "Discover hidden gems and personalized experiences.",
  },
  {
    title: "💬 Share Experiences",
    description: "Share your stories with thousands of travelers worldwide.",
  },
  {
    title: "🛡️ Safety & Trust",
    description: "Your safety is our priority.",
  },
];

const DEVELOPER = {
  name: "Abhishek Dixit",
  role: "Full Stack Developer",
  bio: "Passionate B.Tech IT student focused on Web Development, DSA, and building innovative projects.",
  photo: "./photos 6.49.47 PM/WhatsApp Image 2025-11-03 at 22.46.31.jpeg",
};

export default function AboutPage() {
  const [user, setUser] = useState(null);

  useEffect(() => {
    try {
      const saved = localStorage.getItem("user");
      if (saved) setUser(JSON.parse(saved));
    } catch {
      setUser(null);
    }
  }, []);

  function handleLogout() {
    localStorage.removeItem("user");
    setUser(null);
    window.location.href = "index.html";
  }

  return (
    <>
      <Navbar user={user} onLogout={handleLogout} />

      <PageHero
        title="About TravelBuddy"
        subtitle="Connecting travelers, creating memories, making every trip meaningful."
      />

      <section className="page-content">
        <div className="about-section">
          <img
            src="https://images.unsplash.com/photo-1526772662000-3f88f10405ff?auto=format&fit=crop&w=800&q=80"
            alt="Travelers exploring a scenic route"
          />
          <div>
            <h2>Who We Are</h2>
            <p>travelbuddy is your ultimate companion for smarter, safer &amp; more social travel.</p>
          </div>
        </div>

        <div className="features">
          <h2>What We Do</h2>
          <div className="feature-grid">
            {FEATURES.map((item) => (
              <div className="feature" key={item.title}>
                <h3>{item.title}</h3>
                <p>{item.description}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="vision">
          <h2>Our Vision</h2>
          <p>We aim to make sure no one travels alone again.</p>
        </div>

        <div className="collaboration">
          <h2>Local Service Collaboration</h2>
          <p>We collaborate with trusted local partners to enhance your journey.</p>

          <div className="team">
            <h2>Meet the Developer</h2>
            <div className="team-members">
              <div className="team-member">
                <img src={DEVELOPER.photo} alt={DEVELOPER.name} />
                <h3>{DEVELOPER.name}</h3>
                <p><strong>{DEVELOPER.role}</strong></p>
                <p>{DEVELOPER.bio}</p>
              </div>
            </div>
          </div>
        </div>
      </section>

    </>
  );
}
