import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  useLocation,
} from "react-router-dom";
import Navbar from "./components/Navbar";
import { lazy, Suspense } from "react";
import "./App.css";

// Each page loads only when it is opened (smaller first download).
const Intro = lazy(() => import("./pages/Intro"));
const Home = lazy(() => import("./pages/Home"));
const Login = lazy(() => import("./pages/Login"));
const Product = lazy(() => import("./pages/Product"));
const Prices = lazy(() => import("./pages/Prices"));
const Upload = lazy(() => import("./pages/Upload"));
const UserProfile = lazy(() => import("./pages/UserProfile"));
const ProfileSummary = lazy(() => import("./pages/ProfileSummary"));
const Projects = lazy(() => import("./pages/Projects"));

function PageLoader() {
  return (
    <div className="flow-page-loader" role="status" aria-label="Loading">
      <span />
    </div>
  );
}

function getFlowOnboardingFlags() {
  let hasPlan = localStorage.getItem("flow_plan_selected") === "true";
  try {
    const rawUser = localStorage.getItem("flow_user");
    const parsed = rawUser ? JSON.parse(rawUser) : null;
    const tier = String(
      parsed?.tier || parsed?.subscription || parsed?.plan || ""
    ).toLowerCase();
    // Any plan, the free Basic Demo included, unlocks the questionnaire.
    if (parsed?.isLoggedIn && tier) {
      hasPlan = true;
    }
  } catch {
    // ignore parse errors
  }
  const profileCompleted =
    localStorage.getItem("flow_profile_completed") === "true";
  return { hasPlan, profileCompleted };
}

function ProfileRouteGuard({ children }) {
  const { hasPlan, profileCompleted } = getFlowOnboardingFlags();
  if (profileCompleted) {
    return <Navigate to="/profile_summary" replace />;
  }
  if (!hasPlan) {
    return <Navigate to="/prices" replace />;
  }
  return children;
}

function SummaryRouteGuard({ children }) {
  const { hasPlan, profileCompleted } = getFlowOnboardingFlags();
  if (!hasPlan) {
    return <Navigate to="/prices" replace />;
  }
  if (!profileCompleted) {
    return <Navigate to="/profile" replace />;
  }
  return children;
}

function UploadRouteGuard({ children }) {
  const { hasPlan, profileCompleted } = getFlowOnboardingFlags();
  if (!hasPlan) {
    return <Navigate to="/prices" replace />;
  }
  if (!profileCompleted) {
    return <Navigate to="/profile" replace />;
  }
  return children;
}

function AppContent() {
  const location = useLocation();
  const showNavbar = location.pathname !== "/";

  return (
    <>
      {showNavbar && <Navbar />}
      <Suspense fallback={<PageLoader />}>
      <Routes>
        <Route path="/" element={<Intro />} />
        <Route path="/home" element={<Home />} />
        <Route path="/product" element={<Product />} />
        <Route path="/prices" element={<Prices />} />
        <Route path="/dashboard" element={<Navigate to="/upload" replace />} />
        <Route path="/login" element={<Login />} />
        <Route
          path="/profile"
          element={
            <ProfileRouteGuard>
              <UserProfile />
            </ProfileRouteGuard>
          }
        />
        <Route
          path="/profile_summary"
          element={
            <SummaryRouteGuard>
              <ProfileSummary />
            </SummaryRouteGuard>
          }
        />
        <Route
          path="/projects"
          element={
            <SummaryRouteGuard>
              <Projects />
            </SummaryRouteGuard>
          }
        />
        <Route
          path="/upload"
          element={
            <UploadRouteGuard>
              <Upload />
            </UploadRouteGuard>
          }
        />
        <Route path="*" element={<Navigate to="/home" replace />} />
      </Routes>
      </Suspense>
    </>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AppContent />
    </BrowserRouter>
  );
}

export default App;