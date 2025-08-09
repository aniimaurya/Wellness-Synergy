import { useTheme } from "../contexts/ThemeContext";
import { useAuth } from "../contexts/AuthContext";
import NotificationBell from './NotificationBell';

import { 
  FaSun, 
  FaMoon, 
  FaBars, 
  FaSignOutAlt, 
  FaUser, 
  FaLightbulb,
  FaCog,
  FaQuestionCircle,
  FaGraduationCap
} from "react-icons/fa";
import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";

function Navbar({ toggleSidebar }) {
  const { theme, toggleTheme } = useTheme();
  const { user, setUser } = useAuth();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem("token");
    setUser(null);
    navigate("/home");
  };

  const goToProfile = () => {
    setDropdownOpen(false);
    navigate("/profile");
  };

  const goToSettings = () => {
    setDropdownOpen(false);
    navigate("/settings");
  };

  const goToHelp = () => {
    setDropdownOpen(false);
    navigate("/help");
  };

  const avatarUrl = user?.avatar
    ? `http://localhost:5000${user.avatar}`
    : "https://i.pravatar.cc/40";

  return (
    <nav className="navbar navbar-expand-lg navbar-dark bg-primary px-3 d-flex justify-content-between align-items-center">
      <div className="d-flex align-items-center gap-3">
        <button
          onClick={toggleSidebar}
          className="navbar-hamburger"
          title="Toggle Sidebar"
        >
          <FaBars />
        </button>
        
        {/* Updated Wellness Logo with custom SVG */}
        <div className="navbar-brand mb-0 d-flex align-items-center">
          <div className="logo-container">
            <div className="logo-icon">
              <img 
                src="/wellnessLogo.svg" 
                alt="Wellness Synergy Logo" 
                className="logo-svg"
                width="32" 
                height="32"
              />
            </div>
            <span className="logo-text">Wellness Synergy</span>
          </div>
        </div>
      </div>

      <div className="d-flex align-items-center gap-3">
        <Link 
          to="/insights" 
          className="insights-nav-link"
          title="AI-Powered Health Insights"
        >
          <FaLightbulb className="insights-icon" />
          <span className="insights-label">Insights</span>
          <span className="insights-badge">AI</span>
        </Link>

        {/* Coach Page Link */}
        <Link 
          to="/coach" 
          className="coach-nav-link"
          title="Your Wellness Coach"
        >
          <FaGraduationCap className="coach-icon" />
          <span className="coach-label">Coach</span>
        </Link>

        {/* Notification Bell */}
        <NotificationBell />
        
        <button
          className="btn btn-outline-light d-flex align-items-center justify-content-center"
          onClick={toggleTheme}
          style={{ width: "36px", height: "36px", borderRadius: "50%" }}
          title="Toggle Theme"
        >
          {theme === "dark" ? <FaSun /> : <FaMoon />}
        </button>

        <div
          onClick={() => setDropdownOpen(!dropdownOpen)}
          className="position-relative profile-dropdown"
          style={{ cursor: "pointer" }}
        >
          <div className="profile-avatar">
            <img
              src={avatarUrl}
              alt="Profile"
              className="rounded-circle"
              style={{ width: "36px", height: "36px", objectFit: "cover" }}
            />
            <div className="avatar-status"></div>
          </div>

          {dropdownOpen && (
            <div className="dropdown-menu dropdown-menu-end show mt-2 shadow minimal-dropdown" 
                 style={{ right: 0, left: 'auto', minWidth: '180px' }}>
              <div className="dropdown-header">
                <div className="user-info">
                  <span className="user-name">Hi, {user?.name}</span>
                </div>
              </div>
              
              <div className="dropdown-divider"></div>
              
              <button className="dropdown-item minimal-dropdown-item" onClick={goToProfile}>
                <FaUser className="dropdown-icon me-2" />
                <span>Profile</span>
              </button>
              
              <button className="dropdown-item minimal-dropdown-item" onClick={goToSettings}>
                <FaCog className="dropdown-icon me-2" />
                <span>Settings</span>
              </button>
              
              <button className="dropdown-item minimal-dropdown-item" onClick={goToHelp}>
                <FaQuestionCircle className="dropdown-icon me-2" />
                <span>Help & Support</span>
              </button>
              
              <div className="dropdown-divider"></div>
              
              <button className="dropdown-item minimal-dropdown-item logout-item" onClick={handleLogout}>
                <FaSignOutAlt className="dropdown-icon me-2 text-danger" />
                <span className="text-danger">Logout</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
