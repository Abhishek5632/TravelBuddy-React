import "../styles/Footer.css";

export default function Footer() {
  return (
    <footer className="footer">
      <h3>TravelBuddy</h3>
      <p>&copy; {new Date().getFullYear()} travelbuddy. All rights reserved.</p>
    </footer>
  );
}
