import {
  BrowserRouter as Router,
  Routes,
  Route,
  useLocation,
} from "react-router-dom";
import { useState, useEffect } from "react";
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

import Navbar from "./components/Navbar";
import Sidebar from "./components/Sidebar";

import Home from "./pages/Home";
import Dashboard from "./pages/Dashboard";
import Fitness from "./pages/Fitness";
import Nutrition from "./pages/Nutrition";
import MentalHealth from "./pages/MentalHealth";
import Goals from "./pages/Goals";
import Insights from "./pages/Insights";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Profile from "./pages/Profile";
import Settings from "./pages/Settings";
import HelpSupport from "./pages/HelpSupport";
import Coach from './pages/Coach';

import { AuthProvider } from "./contexts/AuthContext";
import { NotificationProvider } from "./contexts/NotificationContext"; // ADD THIS
import PrivateRoute from "./components/PrivateRoute";
import Notifications from "./pages/Notifications";
import Documentation from './pages/Docs';

// Create QueryClient instance
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      staleTime: 5 * 60 * 1000, // 5 minutes
    },
  },
});

function AppLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [isMobile, setIsMobile] = useState(false);
  const location = useLocation();

  const isPublicRoute = ["/", "/login", "/register", "/home"].includes(
    location.pathname
  );

  // Handle mobile responsiveness
  useEffect(() => {
    const handleResize = () => {
      const mobile = window.innerWidth <= 768;
      setIsMobile(mobile);

      if (mobile) {
        setSidebarOpen(false); // Close sidebar on mobile by default
      } else {
        setSidebarOpen(true); // Open sidebar on desktop by default
      }
    };

    // Set initial state based on screen size
    handleResize();

    // Listen for window resize
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const toggleSidebar = () => {
    setSidebarOpen((prev) => !prev);
  };

  const closeSidebar = () => {
    setSidebarOpen(false);
  };

  // Close sidebar when route changes on mobile only
  useEffect(() => {
    if (isMobile) {
      setSidebarOpen(false);
    }
  }, [location.pathname, isMobile]);

  // Determine sidebar classes based on screen size and state
  const getSidebarClasses = () => {
    let classes = "sidebar";

    if (isMobile) {
      // Mobile behavior
      if (sidebarOpen) {
        classes += " mobile-open";
      }
    } else {
      // Desktop behavior
      if (sidebarOpen) {
        classes += " desktop-visible";
      }
    }

    return classes;
  };

  return (
    <div className="app-wrapper">
      {!isPublicRoute && <Navbar toggleSidebar={toggleSidebar} />}

      <div className="d-flex" style={{ flex: 1 }}>
        {!isPublicRoute && (
          <>
            {/* Mobile Overlay */}
            <div
              className={`sidebar-overlay ${
                sidebarOpen && isMobile ? "show" : ""
              }`}
              onClick={closeSidebar}
            />

            {/* Sidebar */}
            <div className={getSidebarClasses()}>
              <Sidebar />
            </div>
          </>
        )}

        <main className="main-content flex-grow-1 p-3">
          <Routes>
            {/* Public Routes */}
            <Route path="/" element={<Home />} />
            <Route path="/home" element={<Home />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />

            {/* Protected Routes */}
            <Route element={<PrivateRoute />}>
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/insights" element={<Insights />} />
              <Route path="/fitness" element={<Fitness />} />
              <Route path="/nutrition" element={<Nutrition />} />
              <Route path="/mental-health" element={<MentalHealth />} />
              <Route path="/goals" element={<Goals />} />
              <Route path="/profile" element={<Profile />} />
              <Route path="/settings" element={<Settings />} />
              <Route path="/help" element={<HelpSupport />} />
              <Route path="/coach" element={<Coach />} />
              <Route path="/notifications" element={<Notifications />} />
               <Route path="/docs" element={<Documentation />} />
            </Route>
          </Routes>
        </main>
      </div>
    </div>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <Router>
        <AuthProvider>
          <NotificationProvider>
            <AppLayout />
          </NotificationProvider>
        </AuthProvider>
      </Router>
    </QueryClientProvider>
  );
}

export default App;
