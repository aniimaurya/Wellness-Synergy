// Updated Login.jsx
import { useState, useContext } from "react";
import axios from "../api/axiosInstance";
import { AuthContext } from "../contexts/AuthContext";
import { useNavigate, Link } from "react-router-dom";

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const { fetchProfile } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post("/auth/login", { email, password });

      localStorage.setItem("token", res.data.token);
      await fetchProfile();
      navigate("/dashboard"); // Changed to dashboard
    } catch (err) {
      alert(err?.response?.data?.message || "Login failed!");
    }
  };

  return (
    <div
      className="main-content container d-flex justify-content-center align-items-center"
      style={{ minHeight: "80vh" }}
    >
      <div
        className="card-dashboard p-4"
        style={{ maxWidth: "400px", width: "100%" }}
      >
        <h3 className="mb-4 text-center">Login</h3>

        <form onSubmit={handleSubmit}>
          <input
            className="form-control mb-3"
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <input
            className="form-control mb-3"
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          <div className="d-flex justify-content-end mb-3">
            <Link
              to="/forgot-password"
              className="text-decoration-none"
              style={{ fontSize: "0.9rem" }}
            >
              Forgot Password?
            </Link>
          </div>

          <button
            type="submit"
            className="btn text-white w-100"
            style={{
              backgroundColor: "#335542",
              border: "none",
              borderRadius: "8px",
              padding: "0.75rem",
            }}
          >
            Login
          </button>
        </form>

        <div className="text-center mt-3">
          Don't have an account?{" "}
          <Link to="/register" className="text-decoration-none">
            Register here
          </Link>
        </div>
      </div>
    </div>
  );
}

export default Login;
