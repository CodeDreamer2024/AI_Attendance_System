import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { loginAdmin } from "../api.js";

export default function Login() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!username.trim() || !password) {
      setError("Username and password are required.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const res = await loginAdmin(username.trim(), password);

      if (res.data.success) {
        localStorage.setItem("admin", username.trim());
        navigate("/dashboard");
      } else {
        setError(res.data.message || "Invalid credentials.");
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Invalid username or password."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-wrap">
      <form
        className="card login-card"
        onSubmit={handleSubmit}
      >
        <h1>AI Face Recognition Attendance System</h1>

        <h3>Admin Login</h3>

        {error && (
          <p className="msg error">{error}</p>
        )}

        <label htmlFor="username">Username</label>

        <input
          id="username"
          type="text"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          placeholder="Enter username"
          autoFocus
          autoComplete="username"
          required
        />

        <label htmlFor="password">Password</label>

        <input
          id="password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Enter password"
          autoComplete="current-password"
          required
        />

        <button
          type="submit"
          className="btn"
          disabled={loading}
        >
          {loading ? "Signing in..." : "Login"}
        </button>
      </form>
    </div>
  );
}