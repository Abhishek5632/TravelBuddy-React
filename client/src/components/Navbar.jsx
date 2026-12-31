import { useState, useEffect, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import "../styles/navbar.css";

const DEFAULT_AVATAR = "https://cdn-icons-png.flaticon.com/512/1077/1077114.png";

const NAV_LINKS = [
  { label: "Home", to: "/" },
  { label: "Find Companion", to: "/find-companion" },
  { label: "Community", to: "/blog" },
  { label: "Contact", to: "/contact" },
];

function readStoredUser() {
  try {
    return JSON.parse(localStorage.getItem("user") || "null");
  } catch {
    return null;
  }
}

export default function Navbar({ user: userProp, onLogout }) {
  const navigate = useNavigate();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [storedUser, setStoredUser] = useState(() => readStoredUser());
  const profileRef = useRef(null);

  const user = userProp !== undefined ? userProp : storedUser;

  useEffect(() => {
    function handleOutsideClick(e) {
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setDropdownOpen(false);
      }
    }
    document.addEventListener("click", handleOutsideClick);
    return () => document.removeEventListener("click", handleOutsideClick);
  }, []);

  useEffect(() => {
    function syncUser() {
      setStoredUser(readStoredUser());
    }
    window.addEventListener("storage", syncUser);
    return () => window.removeEventListener("storage", syncUser);
  }, []);

  function closeMenus() {
    setDropdownOpen(false);
    setMobileMenuOpen(false);
  }

  function handleLogoutClick(e) {
    e.preventDefault();
    closeMenus();
    if (onLogout) {
      onLogout();
    } else {
      localStorage.removeItem("user");
      setStoredUser(null);
      navigate("/");
    }
  }

  const avatarAlt = user?.name || user?.firstName || "User avatar";

  return (
    <nav className="tb-navbar">
      <div className="tb-nav-container">
        <Link to="/" className="tb-logo" onClick={closeMenus}>
          TravelBuddy
        </Link>

        <div className="tb-links">
          {NAV_LINKS.map((link) => (
            <Link key={link.to} to={link.to} onClick={closeMenus}>
              {link.label}
            </Link>
          ))}
        </div>

        <div className="tb-right">
          <button
            type="button"
            className="tb-burger"
            aria-label="Toggle navigation menu"
            aria-expanded={mobileMenuOpen}
            onClick={() => setMobileMenuOpen((prev) => !prev)}
          >
            <i className="fas fa-bars" />
          </button>

          <div
            className="tb-profile"
            ref={profileRef}
            onClick={() => setDropdownOpen((prev) => !prev)}
          >
            <img src={user?.img || DEFAULT_AVATAR} alt={avatarAlt} />
            <i className="fas fa-caret-down" />

            {dropdownOpen && (
              <div className="tb-dropdown" onClick={(e) => e.stopPropagation()}>
                {user ? (
                  <>
                    <Link to="/profile" onClick={closeMenus}>My Profile</Link>
                    <Link to="/trips" onClick={closeMenus}>Trips</Link>
                    <Link to="/my-blogs" onClick={closeMenus}>My Blogs</Link>
                    <a href="#logout" onClick={handleLogoutClick}>Logout</a>
                  </>
                ) : (
                  <>
                    <Link to="/login" onClick={closeMenus}>Login</Link>
                    <Link to="/signup" onClick={closeMenus}>Create Account</Link>
                  </>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {mobileMenuOpen && (
        <div className="tb-mobile-menu">
          {NAV_LINKS.map((link) => (
            <Link key={link.to} to={link.to} onClick={closeMenus}>
              {link.label}
            </Link>
          ))}
          {user ? (
            <>
              <Link to="/profile" onClick={closeMenus}>My Profile</Link>
              <Link to="/trips" onClick={closeMenus}>Trips</Link>
              <Link to="/my-blogs" onClick={closeMenus}>My Blogs</Link>
              <a href="#logout" onClick={handleLogoutClick}>Logout</a>
            </>
          ) : (
            <>
              <Link to="/login" onClick={closeMenus}>Login</Link>
              <Link to="/signup" onClick={closeMenus}>Create Account</Link>
            </>
          )}
        </div>
      )}
    </nav>
  );
}
