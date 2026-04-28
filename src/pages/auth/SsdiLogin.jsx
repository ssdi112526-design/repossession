import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { authService } from "../../services/auth.service";
import useAuth from "../../hooks/useAuth";
import "../../styles/auth.css";

export default function SsdiLogin() {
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
      const data = await authService.ssdiLogin(form);

      if (!data?.user || !data?.token) {
        throw new Error("Invalid login response");
      }

      if (data.user.role !== "SSDI_SUPER_ADMIN") {
        throw new Error("Only SSDI admin can login here.");
      }

      login({
        user: data.user,
        token: data.token,
      });

      navigate("/ssdi/dashboard", { replace: true });
    } catch (err) {
      setError(
        err?.response?.data?.message ||
          err?.message ||
          "SSDI admin login failed"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <form className="auth-box" onSubmit={handleSubmit}>
        <h2>SSDI Admin Login</h2>
        <p className="auth-info">Login to manage the SSDI CRM platform.</p>

        <input
          type="email"
          name="email"
          placeholder="Admin Email"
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
          <span onClick={() => navigate("/")}>← Back to Login Portal</span>
        </p>
      </form>
    </div>
  );
}