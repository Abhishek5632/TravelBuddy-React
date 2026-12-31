import { useCallback, useEffect, useRef, useState } from "react";
import { BrowserRouter, Route, Routes, Navigate } from "react-router-dom";
import Navbar from "./components/Navbar";
import Hero from "./components/Hero";
import LoginForm from "./components/LoginForm";
import PlannerForm from "./components/PlannerForm";
import BudgetCard from "./components/BudgetCard";
import DayPlan from "./components/DayPlan";
import Tips from "./components/Tips";
import SavedPlans from "./components/SavedPlans";
import Footer from "./components/footer";
import AboutPage from "./pages/AboutPage";
import { api } from "./services/api";
import CompanionProfilePage from "./pages/CompanionProfilePage";
import BlogPage from "./pages/BlogPage";
import BlogsPage from "./pages/BlogsPage";
import WriteBlogPage from "./pages/WriteBlogPage";
import CabBookingPage from "./pages/CabBookingPage";
import HomePage from "./pages/HomePage";
import AdventureGuidePage from "./pages/AdventureGuidePage";
import CityGuidePage from "./pages/CityGuidePage";
import GuidesPage from "./pages/GuidesPage";
import FindCompanionPage from "./pages/FindCompanionPage";
import TripPlannerPage from "./pages/TripPlannerPage";
import SignUpPage from "./pages/SignUpPage";
import SignInPage from "./pages/SignInPage";
import ProfilePage from "./pages/ProfilePage";
import SafetyPage from "./pages/SafetyPage";
import TrackPage from "./pages/TrackPage";
import ServicesPage from "./pages/ServicesPage";
import EssentialsPage from "./pages/EssentialsPage";
import TripsPage from "./pages/TripsPage";
import ChatPage from "./pages/ChatPage";
import ContactPage from "./pages/ContactPage";
import ScrollToTop from  "./components/ScrollToTop";
import TripRoomsPage from "./pages/TripRoomsPage";
import RoomPage from "./pages/RoomPage";



function App() {
  const loggedIn = Boolean(localStorage.getItem("token"));
  const [current, setCurrent] = useState(null);
  const [version, setVersion] = useState(0);
  const [saved, setSaved] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const resultRef = useRef(null);

  const loadSaved = useCallback(() => {
    api("/api/trip-plans")
      .then((data) => setSaved(data.plans || []))
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (loggedIn) loadSaved();
  }, [loggedIn, loadSaved]);

  useEffect(() => {
    if (version) resultRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [version]);

  function showPlan(next) {
    setCurrent(next);
    setVersion((v) => v + 1);
  }

  async function makePlan(body) {
    setError("");
    setLoading(true);
    try {
      const data = await api("/api/plan-trip", { method: "POST", body });
      showPlan(data);
      loadSaved();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function deletePlan(id) {
    try {
      await api(`/api/trip-plans/${id}`, { method: "DELETE" });
      loadSaved();
    } catch (err) {
      setError(err.message);
    }
  }

  const plannerView = (
    <>
      <Hero />
      <main className="wrap">
        {!loggedIn ? (
          <LoginForm />
        ) : (
          <>
            <PlannerForm onSubmit={makePlan} loading={loading} error={error} />

            {loading && (
              <div className="spin" style={{ display: "block" }}>
                ⏳ Building your itinerary… this can take 15–30 seconds.
              </div>
            )}

            {current && (
              <section ref={resultRef}>
                <BudgetCard plan={current.plan} />
                <div className="split">
                  <DayPlan key={version} days={current.plan.days} />
                  <Tips
                    tips={current.plan.tips}
                    loading={loading}
                    onRefine={(instruction) =>
                      makePlan({
                        ...current.input,
                        instruction,
                        previousPlan: current.plan,
                      })
                    }
                  />
                </div>
              </section>
            )}

            <SavedPlans
              plans={saved}
              onOpen={(p) => showPlan({ input: p.request, plan: p.plan })}
              onDelete={deletePlan}
            />
          </>
        )}
      </main>
    </>
  );

  return (
    <BrowserRouter>
  <ScrollToTop />
  <Navbar />
  <Routes>
    ...
  </Routes>



      <Navbar />
            <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/adventure-guide" element={<AdventureGuidePage />} />
        <Route path="/companion-profile" element={<CompanionProfilePage />} />
        <Route path="/blog" element={<BlogPage />} />
        <Route path="/my-blogs" element={<BlogsPage />} />
        <Route path="/write-blog" element={<WriteBlogPage />} />
        <Route path="/cab" element={<CabBookingPage tier="all" />} />
        <Route path="/bookcab" element={<CabBookingPage tier="luxury" />} />
        <Route path="/bookcab2" element={<CabBookingPage tier="economy" />} />
        <Route path="/city-guide" element={<CityGuidePage />} />
        <Route path="/guides" element={<GuidesPage />} />
        <Route path="/find-companion" element={<FindCompanionPage />} />
        <Route path="/planner" element={plannerView} />
        <Route path="/trip-planner" element={<TripPlannerPage />} />
        <Route path="/trip-rooms" element={<TripRoomsPage />} />
        <Route path="/room" element={<RoomPage />} />
        <Route path="/signup" element={<SignUpPage />} />
        <Route path="/signin" element={<SignInPage />} />
        <Route path="/profile" element={<ProfilePage />} />
        <Route path="/safety" element={<SafetyPage />} />
        <Route path="/track" element={<TrackPage />} />
        <Route path="/services" element={<ServicesPage />} />
        <Route path="/essentials" element={<EssentialsPage />} />
        <Route path="/trips" element={<TripsPage />} />
        <Route path="/contact" element={<ContactPage />} />
        <Route path="/chat" element={<ChatPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>


      <Footer />
    </BrowserRouter>
  );
}

export default App;
