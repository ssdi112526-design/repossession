import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { authService } from "../../services/auth.service";
import useAuth from "../../hooks/useAuth";
import "../../styles/auth.css";

export default function RepoAgentLogin() {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [form, setForm] = useState({
    email: "",
    password: "",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    setForm((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const data = await authService.repoAgentLogin(form);

      if (!data?.user || !data?.token) {
        throw new Error("Invalid login response");
      }

      const allowedRoles = [
        "TEAM_LEADER",
        "HEAD_OFFICE_STAFF",
        "OFFICE_STAFF",
        "REPO_STAFF",
        "REPO_VIEWER",
      ];

      if (!allowedRoles.includes(data.user.role)) {
        throw new Error("Only repo staff can login here.");
      }

      login({
        user: data.user,
        token: data.token,
      });

      navigate("/home", { replace: true });
    } catch (err) {
      setError(
        err?.response?.data?.message ||
          err?.message ||
          "Repo agent login failed"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <form className="auth-box" onSubmit={handleSubmit}>
        <h2>Repo Staff Login</h2>
        <p className="auth-info">
          Login for team leader, office staff, and field accounts.
        </p>

        <input
          type="email"
          name="email"
          placeholder="Agent Email"
          value={form.email}
          onChange={handleChange}
          required
        />

        <input
          type="password"
          name="password"
          placeholder="Password"
          value={form.password}
          onChange={handleChange}
          required
        />

        <button type="submit" className="auth-button" disabled={loading}>
          {loading ? "Please wait..." : "Login"}
        </button>

        {error && <p className="auth-message error">{error}</p>}

        <p className="auth-link">
          <span onClick={() => navigate("/forgot-password")}>
            Forgot password?
          </span>
        </p>

        <p className="auth-link">
          <span onClick={() => navigate("/")}>← Back to Login Portal</span>
        </p>
      </form>
    </div>
  );
}