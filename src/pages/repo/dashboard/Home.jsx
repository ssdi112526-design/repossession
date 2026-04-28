import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import useAuth from "../../../hooks/useAuth";
import { repoCaseService } from "../../../services/repoCase.service";
import { repoUserService } from "../../../services/repoUser.service";
import "../../../styles/dashboard.css";

const isToday = (value) => {
  if (!value) return false;

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return false;

  const today = new Date();

  return (
    date.getDate() === today.getDate() &&
    date.getMonth() === today.getMonth() &&
    date.getFullYear() === today.getFullYear()
  );
};

export default function Home() {
  const { auth } = useAuth();

  const [stats, setStats] = useState({
    cases: 0,
    users: 0,
    pendingConfirmations: 0,
    todayActivity: 0,
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadDashboardStats = useCallback(async () => {
    if (!auth?.token) return;

    try {
      setLoading(true);
      setError("");

      const [casesRes, usersRes] = await Promise.all([
        repoCaseService.getCases(auth.token, { page: 1, limit: 200 }),
        repoUserService.getUsers(auth.token),
      ]);

      const casePayload = casesRes?.data || {};
      const caseItems = Array.isArray(casePayload?.items) ? casePayload.items : [];
      const totalCases = Number(casePayload?.total || caseItems.length || 0);

      const usersList = Array.isArray(usersRes?.data)
        ? usersRes.data
        : Array.isArray(usersRes?.users)
        ? usersRes.users
        : [];

      const pendingConfirmations = caseItems.filter(
        (item) =>
          item?.confirmationStatus === "PENDING" ||
          item?.repoStatus === "PENDING_CONFIRMATION"
      ).length;

      const todayActivity = caseItems.filter((item) =>
        isToday(item?.lastActionAt || item?.updatedAt || item?.createdAt)
      ).length;

      setStats({
        cases: totalCases,
        users: usersList.length,
        pendingConfirmations,
        todayActivity,
      });
    } catch (err) {
      setError(err?.response?.data?.message || "Failed to load dashboard stats");
      setStats({
        cases: 0,
        users: 0,
        pendingConfirmations: 0,
        todayActivity: 0,
      });
    } finally {
      setLoading(false);
    }
  }, [auth?.token]);

  useEffect(() => {
    loadDashboardStats();
  }, [loadDashboardStats]);

  return (
    <div className="content">
      <div className="welcome">
        <div className="welcome-left">
          <h2>Welcome back</h2>
          <p className="muted">Here’s a quick overview of your repo company.</p>
          {error && <p className="error-text">{error}</p>}
        </div>

        <div className="stats">
          <div className="stat">
            <div className="stat-value">{loading ? "..." : stats.cases}</div>
            <div className="stat-label">Cases</div>
          </div>

          <div className="stat">
            <div className="stat-value">{loading ? "..." : stats.users}</div>
            <div className="stat-label">Users</div>
          </div>

          <div className="stat">
            <div className="stat-value">
              {loading ? "..." : stats.pendingConfirmations}
            </div>
            <div className="stat-label">Pending Confirmations</div>
          </div>

          <div className="stat">
            <div className="stat-value">
              {loading ? "..." : stats.todayActivity}
            </div>
            <div className="stat-label">Today Activity</div>
          </div>
        </div>
      </div>

      <div className="starter-cards">
        <Link to="/upload-records" className="dashboard-card-link">
          <div className="card action-card dashboard-action-card">
            <div className="action-icon">📁</div>
            <h4>Upload Records</h4>
            <p className="muted small">Upload repo vehicle records</p>
          </div>
        </Link>

        <Link to="/find-vehicles" className="dashboard-card-link">
          <div className="card action-card dashboard-action-card">
            <div className="action-icon">🚗</div>
            <h4>Find Vehicles</h4>
            <p className="muted small">Search vehicle, customer, loan or bank</p>
          </div>
        </Link>

        <Link to="/users" className="dashboard-card-link">
          <div className="card action-card dashboard-action-card">
            <div className="action-icon">👤</div>
            <h4>Manage Users</h4>
            <p className="muted small">Create and view repo staff</p>
          </div>
        </Link>

        <Link to="/confirmation" className="dashboard-card-link">
          <div className="card action-card dashboard-action-card">
            <div className="action-icon">✅</div>
            <h4>Confirmations</h4>
            <p className="muted small">Review pending field confirmations</p>
          </div>
        </Link>
      </div>
    </div>
  );
}