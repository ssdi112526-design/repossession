import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import useAuth from "../../../hooks/useAuth";
import { dashboardService } from "../../../services/dashboard.service";
import "../../../styles/dashboard.css";

export default function Home() {
  const { auth } = useAuth();

  const [stats, setStats] = useState({
    cases: 0,
    pendingConfirmations: 0,
    confirmations: 0,
    todayActivity: 0,
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadDashboardStats = useCallback(async () => {
    if (!auth?.token) return;

    try {
      setLoading(true);
      setError("");

      const [casesRes, pendingConfirmationsRes, confirmationsRes, activityRes] =
        await Promise.all([
          dashboardService.getTotalCases(auth.token),
          dashboardService.getPendingConfirmationsCount(auth.token),
          dashboardService.getConfirmationsCount(auth.token),
          dashboardService.getTodayActivity(auth.token),
        ]);

      setStats({
        cases: casesRes?.data?.total || 0,
        pendingConfirmations:
          pendingConfirmationsRes?.data?.pendingConfirmations || 0,
        confirmations: confirmationsRes?.data?.totalConfirmations || 0,
        todayActivity: activityRes?.data?.todayActivity || 0,
      });
    } catch (err) {
      setError(err?.response?.data?.message || "Failed to load dashboard stats");
      setStats({
        cases: 0,
        pendingConfirmations: 0,
        confirmations: 0,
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
          <p className="muted">Here's a quick overview of your repo company.</p>
          {error && <p className="error-text">{error}</p>}
        </div>

        <div className="stats stats-single-row">
          <div className="stat">
            <div className="stat-value">{loading ? "..." : stats.cases}</div>
            <div className="stat-label">Cases</div>
          </div>

          <div className="stat">
            <div className="stat-value">
              {loading ? "..." : stats.pendingConfirmations}
            </div>
            <div className="stat-label">Pending Confirmations</div>
          </div>

          <div className="stat">
            <div className="stat-value">
              {loading ? "..." : stats.confirmations}
            </div>
            <div className="stat-label">Confirmations</div>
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
