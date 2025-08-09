import { useContext, useState, useRef, useEffect } from "react";
import { motion } from "framer-motion";
import { FaUser, FaCamera, FaTrash, FaEdit } from "react-icons/fa";
import { AuthContext } from "../contexts/AuthContext";
import axios from "../api/axiosInstance";

function Profile() {
  const { user, setUser, fetchProfile } = useContext(AuthContext);
  const [formData, setFormData] = useState({
    name: user?.name || "",
    email: user?.email || "",
    password: "",
    bio: user?.bio || "",
    gender: user?.gender || "",
  });

  const [avatar, setAvatar] = useState(null);
  const [preview, setPreview] = useState(null);
  const [saving, setSaving] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setDropdownOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  if (!user) return (
    <div className="main-content d-flex justify-content-center align-items-center" style={{ minHeight: "60vh" }}>
      <div className="text-center">
        <div className="loading-spinner"></div>
        <p className="mt-3 text-muted">Loading profile...</p>
      </div>
    </div>
  );

  const handleChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    setAvatar(file);
    setPreview(URL.createObjectURL(file));
    setDropdownOpen(false);
  };

  const handleRemoveAvatar = () => {
    setAvatar(null);
    setPreview(null);
    setFormData((prev) => ({ ...prev, removeAvatar: true }));
    setDropdownOpen(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);

    const data = new FormData();
    data.append("name", formData.name);
    data.append("email", formData.email);
    data.append("bio", formData.bio);
    data.append("gender", formData.gender);
    if (formData.password) data.append("password", formData.password);
    if (avatar) data.append("avatar", avatar);
    if (formData.removeAvatar) data.append("removeAvatar", "true");

    try {
      await axios.put("/users/profile", data, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      await fetchProfile();
      setAvatar(null);
      setPreview(null);
      setFormData((prev) => ({ ...prev, password: "" }));
      alert("Profile updated successfully!");
    } catch {
      alert("Error updating profile.");
    } finally {
      setSaving(false);
    }
  };

  const imageSrc = preview
    ? preview
    : user?.avatar
    ? `${import.meta.env.VITE_API_BASE_URL || "http://localhost:5000"}${user.avatar}`
    : "https://i.pravatar.cc/150";

  return (
    <div className="main-content container">
      <motion.div
        className="profile-header mb-5"
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
        style={{
          padding: '2rem',
          borderRadius: '12px',
          color: 'white'
        }}
      >
        <div className="d-flex align-items-center">
          
          <div>
            <h1 className="profile-title mb-2">My Profile</h1>
            <p className="profile-subtitle">Manage your personal information and preferences</p>
          </div>
        </div>
      </motion.div>

      <div className="row">
        <div className="col-md-4 mb-4">
          <motion.div
            className="card-dashboard profile-card"
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
          >
            <div className="profile-avatar-section">
              <div className="profile-avatar-container" ref={dropdownRef}>
                <div className="profile-avatar-frame">
                  <img
                    src={imageSrc}
                    alt="Profile Avatar"
                    className="profile-avatar-img"
                    onClick={() => setDropdownOpen(!dropdownOpen)}
                  />
                  <div className="avatar-overlay" onClick={() => setDropdownOpen(!dropdownOpen)}>
                    <FaCamera className="camera-icon" />
                  </div>
                </div>

                {dropdownOpen && (
                  <div className="avatar-dropdown-menu">
                    <label className="avatar-dropdown-item">
                      <FaCamera className="me-2" />
                      <span>Upload Photo</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleFileChange}
                        style={{ display: "none" }}
                      />
                    </label>
                    {(user?.avatar || preview) && (
                      <button
                        type="button"
                        className="avatar-dropdown-item text-danger"
                        onClick={handleRemoveAvatar}
                      >
                        <FaTrash className="me-2" />
                        <span>Remove Photo</span>
                      </button>
                    )}
                  </div>
                )}
              </div>
              
              <div className="profile-basic-info">
                <h4 className="profile-name">{user?.name}</h4>
                <p className="profile-email">{user?.email}</p>
                {user?.bio && <p className="profile-bio">{user?.bio}</p>}
              </div>
            </div>
          </motion.div>
        </div>

        <div className="col-md-8">
          <motion.div
            className="card-dashboard"
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
          >
            <div className="card-header">
              <h5 className="card-title">
                <FaEdit className="me-2" />
                Edit Profile Information
              </h5>
            </div>

            <form onSubmit={handleSubmit} className="profile-form p-4">
              <div className="row">
                <div className="col-md-6 mb-4">
                  <label className="form-label fw-semibold">Full Name</label>
                  <input
                    className="form-control enhanced-input"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="Enter your full name"
                    required
                  />
                </div>

                <div className="col-md-6 mb-4">
                  <label className="form-label fw-semibold">Email Address</label>
                  <input
                    className="form-control enhanced-input"
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="Enter your email"
                    required
                  />
                </div>
              </div>

              <div className="row">
                <div className="col-md-6 mb-4">
                  <label className="form-label fw-semibold">Gender</label>
                  <select
                    className="form-control enhanced-input"
                    name="gender"
                    value={formData.gender}
                    onChange={handleChange}
                  >
                    <option value="">Select Gender</option>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </div>

                <div className="col-md-6 mb-4">
                  <label className="form-label fw-semibold">New Password</label>
                  <input
                    className="form-control enhanced-input"
                    type="password"
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    placeholder="Leave blank to keep current password"
                  />
                </div>
              </div>

              <div className="mb-4">
                <label className="form-label fw-semibold">Bio</label>
                <textarea
                  className="form-control enhanced-input"
                  name="bio"
                  rows={4}
                  value={formData.bio}
                  onChange={handleChange}
                  placeholder="Tell us a little about yourself and your wellness journey..."
                />
              </div>

              <div className="form-actions">
                <button
                  type="submit"
                  className="btn btn-success enhanced-btn px-4 py-2"
                  disabled={saving}
                  style={{ 
                    background: 'linear-gradient(135deg, #22c55e 0%, #345644 100%)',
                    border: 'none'
                  }}
                >
                  {saving ? (
                    <>
                      <div className="spinner-border spinner-border-sm me-2" role="status"></div>
                      Saving Changes...
                    </>
                  ) : (
                    <>
                      Save Changes
                    </>
                  )}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      </div>
    </div>
  );
}

export default Profile;
