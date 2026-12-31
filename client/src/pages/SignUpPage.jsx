import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "../styles/SignUp.css";

const DEFAULT_AVATAR = "https://cdn-icons-png.flaticon.com/512/1077/1077114.png";

const BASE_URL =
  window.location.hostname === "localhost"
    ? "http://localhost:5001"
    : "https://travelbuddy-hluu.onrender.com";

function verhoeffCheck(idValue) {
  const d = [
    [0, 1, 2, 3, 4, 5, 6, 7, 8, 9],
    [1, 2, 3, 4, 0, 6, 7, 8, 9, 5],
    [2, 3, 4, 0, 1, 7, 8, 9, 5, 6],
    [3, 4, 0, 1, 2, 8, 9, 5, 6, 7],
    [4, 0, 1, 2, 3, 9, 5, 6, 7, 8],
    [5, 9, 8, 7, 6, 0, 4, 3, 2, 1],
    [6, 5, 9, 8, 7, 1, 0, 4, 3, 2],
    [7, 6, 5, 9, 8, 2, 1, 0, 4, 3],
    [8, 7, 6, 5, 9, 3, 2, 1, 0, 4],
    [9, 8, 7, 6, 5, 4, 3, 2, 1, 0],
  ];

  const p = [
    [0, 1, 2, 3, 4, 5, 6, 7, 8, 9],
    [1, 5, 7, 6, 2, 8, 3, 0, 9, 4],
    [5, 8, 0, 3, 7, 9, 6, 1, 4, 2],
    [8, 9, 1, 6, 0, 4, 3, 5, 2, 7],
    [9, 4, 5, 3, 1, 2, 6, 8, 7, 0],
    [4, 2, 8, 6, 5, 7, 3, 9, 0, 1],
    [2, 7, 9, 3, 8, 0, 6, 4, 1, 5],
    [7, 0, 4, 6, 9, 1, 3, 2, 5, 8],
  ];

  let c = 0;
  idValue
    .split("")
    .reverse()
    .forEach((num, i) => {
      c = d[c][p[i % 8][parseInt(num, 10)]];
    });

  return c === 0;
}

export default function SignUpPage() {
  const navigate = useNavigate();

  const [flying, setFlying] = useState(false);
  const [previewImg, setPreviewImg] = useState(DEFAULT_AVATAR);
  const [profileBase64, setProfileBase64] = useState("");

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [college, setCollege] = useState("");
  const [age, setAge] = useState("");
  const [travelStyle, setTravelStyle] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [nationalId, setNationalId] = useState("");
  const [gender, setGender] = useState("");
  const [emergencyName, setEmergencyName] = useState("");
  const [emergencyPhone, setEmergencyPhone] = useState("");
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [newsletter, setNewsletter] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  function handlePhotoChange(e) {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (ev) => {
      const result = ev.target?.result;
      if (typeof result === "string") {
        setPreviewImg(result);
        setProfileBase64(result);
      }
    };
    reader.readAsDataURL(file);
  }

  function handleSignInTransition(e) {
    e.preventDefault();
    setFlying(true);
    setTimeout(() => {
      navigate("/signin");
    }, 1000);
  }

  async function handleSubmit(e) {
    e.preventDefault();

    const cleanFirst = firstName.trim();
    const cleanLast = lastName.trim();
    const cleanEmail = email.trim();
    const cleanPhone = phone.trim();
    const cleanCollege = college.trim();
    const cleanId = nationalId.trim();
    const cleanEmergencyName = emergencyName.trim();
    const cleanEmergencyPhone = emergencyPhone.trim();

    if (!cleanFirst || !password) {
      alert("Please fill required fields.");
      return;
    }
    if (password.length < 8) {
      alert("Password must be at least 8 characters.");
      return;
    }
    if (password !== confirmPassword) {
      alert("Passwords do not match!");
      return;
    }
    if (!/^[6-9]\d{9}$/.test(cleanPhone)) {
      alert("Enter a valid 10-digit Indian phone number.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      alert("Invalid email address.");
      return;
    }
    if (!/^\d{12}$/.test(cleanId) || !verhoeffCheck(cleanId)) {
      alert("Invalid ID number!");
      return;
    }
    if (!gender) {
      alert("Please select your gender.");
      return;
    }
    if (!cleanEmergencyName) {
      alert("Please enter emergency contact name.");
      return;
    }
    if (!/^[6-9]\d{9}$/.test(cleanEmergencyPhone)) {
      alert("Enter a valid 10-digit emergency contact number.");
      return;
    }
    if (!termsAccepted) {
      alert("Please accept the Terms & Privacy Policy.");
      return;
    }

    const payload = {
      firstName: cleanFirst,
      lastName: cleanLast,
      email: cleanEmail,
      phone: cleanPhone,
      college: cleanCollege,
      age,
      travelStyle,
      password,
      aadhaar: cleanId,
      gender,
      emergencyContact: {
        name: cleanEmergencyName,
        phone: cleanEmergencyPhone,
      },
      newsletter,
      img: profileBase64 || DEFAULT_AVATAR,
    };

    setSubmitting(true);
    try {
      const res = await fetch(`${BASE_URL}/api/signup`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();

      if (data.success) {
        alert("🎉 Account created successfully!");
        navigate("/signin");
      } else {
        alert("⚠️ " + (data.message || "Could not create account."));
      }
    } catch (err) {
      console.error(err);
      alert("❌ Server error. Please try again later.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="tb-signup-page">
      <div className="tb-auth-container">
        <div className="tb-auth-panel">
          <h2>Welcome Aboard!</h2>
          <p>Already a member? Sign in to continue your adventure.</p>
          <Link to="/signin" onClick={handleSignInTransition}>
            Sign In ✈️
          </Link>
        </div>

        <div className="tb-auth-box">
          <h1>Join the Travel Tribe 🌍</h1>
          <p>Create your TravelBuddy account to meet new companions!</p>

          <form onSubmit={handleSubmit}>
            <div className="tb-profile-upload">
              <label htmlFor="profilePhoto">
                <b>Profile Photo</b>
              </label>
              <div className="tb-photo-preview">
                <img src={previewImg} alt="Preview" />
              </div>
              <input
                type="file"
                id="profilePhoto"
                name="profilePhoto"
                accept="image/*"
                onChange={handlePhotoChange}
                required
              />
            </div>

            <div className="tb-form-row">
              <div className="tb-form-group">
                <label htmlFor="firstName">First Name</label>
                <input
                  type="text"
                  id="firstName"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  required
                />
              </div>

              <div className="tb-form-group">
                <label htmlFor="lastName">Last Name</label>
                <input
                  type="text"
                  id="lastName"
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="tb-form-group">
              <label htmlFor="email">Email Address</label>
              <input
                type="email"
                id="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="tb-form-group">
              <label htmlFor="phone">Phone Number</label>
              <input
                type="tel"
                id="phone"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                required
              />
            </div>

            <div className="tb-form-group">
              <label htmlFor="college">College (Optional)</label>
              <input
                type="text"
                id="college"
                value={college}
                onChange={(e) => setCollege(e.target.value)}
              />
            </div>

            <div className="tb-form-row">
              <div className="tb-form-group">
                <label htmlFor="age">Age</label>
                <select
                  id="age"
                  value={age}
                  onChange={(e) => setAge(e.target.value)}
                  required
                >
                  <option value="">Select your age range</option>
                  <option value="18-22">18-22</option>
                  <option value="23-27">23-27</option>
                  <option value="28-32">28-32</option>
                  <option value="33+">33+</option>
                </select>
              </div>

              <div className="tb-form-group">
                <label htmlFor="travelStyle">Travel Style</label>
                <select
                  id="travelStyle"
                  value={travelStyle}
                  onChange={(e) => setTravelStyle(e.target.value)}
                  required
                >
                  <option value="">What&apos;s your vibe?</option>
                  <option value="budget">Budget Explorer 💰</option>
                  <option value="adventure">Adventure Seeker 🏔️</option>
                  <option value="cultural">Culture Enthusiast 🏛️</option>
                  <option value="relaxed">Chill Traveler 🏖️</option>
                  <option value="party">Party Hopper 🎉</option>
                  <option value="solo">Solo to Group 👥</option>
                </select>
              </div>
            </div>

            <div className="tb-form-group">
              <label htmlFor="password">Password</label>
              <input
                type="password"
                id="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            <div className="tb-form-group">
              <label htmlFor="confirmPassword">Confirm Password</label>
              <input
                type="password"
                id="confirmPassword"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
              />
            </div>

            <div className="tb-form-group">
              <label htmlFor="aadhaar">Aadhaar Number</label>
              <input
                type="text"
                id="aadhaar"
                value={nationalId}
                onChange={(e) => setNationalId(e.target.value)}
                maxLength={12}
                pattern="\d{12}"
                required
              />
            </div>

            <div className="tb-form-group">
              <label htmlFor="gender">
                <i className="fas fa-user-shield" /> Gender
              </label>
              <select
                id="gender"
                value={gender}
                onChange={(e) => setGender(e.target.value)}
                required
              >
                <option value="">Select Gender</option>
                <option value="female">Female</option>
                <option value="male">Male</option>
                <option value="other">Other / Prefer not to say</option>
              </select>
            </div>

            <div className="tb-form-group">
              <label htmlFor="emergencyName">
                <i className="fas fa-user-friends" /> Emergency Contact Name
              </label>
              <input
                type="text"
                id="emergencyName"
                placeholder="Enter emergency contact name"
                value={emergencyName}
                onChange={(e) => setEmergencyName(e.target.value)}
                required
              />
            </div>

            <div className="tb-form-group">
              <label htmlFor="emergencyPhone">
                <i className="fas fa-phone-alt" /> Emergency Contact Phone
              </label>
              <input
                type="tel"
                id="emergencyPhone"
                placeholder="Enter emergency contact number"
                pattern="[0-9]{10}"
                maxLength={10}
                value={emergencyPhone}
                onChange={(e) => setEmergencyPhone(e.target.value)}
                required
              />
            </div>

            <div className="tb-checkbox-group">
              <input
                type="checkbox"
                id="terms"
                checked={termsAccepted}
                onChange={(e) => setTermsAccepted(e.target.checked)}
                required
              />
              <label htmlFor="terms">
                I agree to the <Link to="/about">Terms</Link> &amp;{" "}
                <Link to="/safety">Privacy Policy</Link>
              </label>
            </div>

            <div className="tb-checkbox-group">
              <input
                type="checkbox"
                id="newsletter"
                checked={newsletter}
                onChange={(e) => setNewsletter(e.target.checked)}
              />
              <label htmlFor="newsletter">Send me travel tips &amp; updates</label>
            </div>

            <button type="submit" className="tb-btn-full" disabled={submitting}>
              {submitting ? "Creating Account..." : "Create Account 🚀"}
            </button>
          </form>
        </div>

        <div className={`tb-plane ${flying ? "fly-left" : ""}`} aria-hidden="true">
          ✈️
        </div>
      </div>
    </div>
  );
}
