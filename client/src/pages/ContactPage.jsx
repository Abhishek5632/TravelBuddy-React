import { useState } from "react";
import PageHero from "../components/pagehero";
import "../styles/Contact.css";

const CONTACT_INFO = [
  {
    title: "📍 Our Office",
    detail: "123 Travel Street, Delhi, India",
  },
  {
    title: "📞 Call Us",
    detail: "+91 98765 43210",
  },
  {
    title: "📧 Email",
    detail: "support@travelbuddy.com",
  },
];

export default function ContactPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [submitted, setSubmitted] = useState(false);

  function handleSubmit(e) {
    e.preventDefault();
    setSubmitted(true);
    setName("");
    setEmail("");
    setMessage("");
  }

  return (
    <div className="tb-contact-page">
      <PageHero
        title="Contact Us"
        subtitle="We’d love to hear from you! Send us your queries and feedback."
        icons={["✈️", "🏔️", "🌊", "🏛️"]}
      />

      <section className="tb-contact-content">
        <form className="tb-contact-form" onSubmit={handleSubmit}>
          <label htmlFor="contact-name">Your Name</label>
          <input
            id="contact-name"
            type="text"
            required
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              if (submitted) setSubmitted(false);
            }}
          />

          <label htmlFor="contact-email">Email</label>
          <input
            id="contact-email"
            type="email"
            required
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              if (submitted) setSubmitted(false);
            }}
          />

          <label htmlFor="contact-message">Message</label>
          <textarea
            id="contact-message"
            required
            value={message}
            onChange={(e) => {
              setMessage(e.target.value);
              if (submitted) setSubmitted(false);
            }}
          />

          <button type="submit">Send Message</button>

          {submitted && (
            <p className="tb-contact-success" role="status">
              ✅ Message Sent Successfully!
            </p>
          )}
        </form>

        <div className="tb-contact-info">
          {CONTACT_INFO.map((box) => (
            <div className="tb-contact-info-box" key={box.title}>
              <h3>{box.title}</h3>
              <p>{box.detail}</p>
            </div>
          ))}
        </div>

        <div className="tb-contact-map">
          <iframe
            title="TravelBuddy Office Location"
            width="100%"
            height="300"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            src="https://www.google.com/maps?q=Connaught+Place,+New+Delhi,+India&output=embed"
          />
        </div>
      </section>
    </div>
  );
}
