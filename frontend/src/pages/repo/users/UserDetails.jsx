import { useCallback, useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { FiKey, FiShield, FiShieldOff } from "react-icons/fi";
import useAuth from "../../../hooks/useAuth";
import { repoUserService } from "../../../services/repoUser.service";
import { formatRepoRole } from "../../../constants/repoRoles";
import "../../../styles/users.css";

export default function UserDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { auth } = useAuth();

  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadUser = useCallback(async () => {
    if (!id || !auth?.token) return;

    try {
      setLoading(true);
      setError("");

      const res = await repoUserService.getUserById(id, auth.token);
      setUser(res?.data || res?.user || null);
    } catch (err) {
      setError(err?.response?.data?.message || "Failed to load user details");
    } finally {
      setLoading(false);
    }
  }, [id, auth?.token]);

  useEffect(() => {
    loadUser();
  }, [loadUser]);

  const handleToggleStatus = async () => {
    if (!user) return;

    const userId = user._id || user.id;
    const nextStatus = !user.isActive;

    try {
      await repoUserService.changeUserStatus(userId, nextStatus, auth.token);
      await loadUser();
    } catch (err) {
      alert(err?.response?.data?.message || "Failed to update user status");
    }
  };

  const handleResetPassword = async () => {
    if (!user) return;

    const userId = user._id || user.id;
    const newPassword = window.prompt(
      `Enter new password for ${user.name || "this user"}:`
    );

    if (!newPassword) return;

    try {
      await repoUserService.resetUserPassword(userId, newPassword, auth.token);
      alert("Password reset successful");
    } catch (err) {
      alert(err?.response?.data?.message || "Failed to reset password");
    }
  };

  if (loading) {
    return <div className="page">Loading user details...</div>;
  }

  if (error) {
    return (
      <div className="page">
        <p className="error-text">{error}</p>
        <button
          type="button"
          className="secondary-page-btn"
          onClick={() => navigate("/users")}
        >
          Back to Users
        </button>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="page">
        <p>User not found.</p>
        <button
          type="button"
          className="secondary-page-btn"
          onClick={() => navigate("/users")}
        >
          Back to Users
        </button>
      </div>
    );
  }

  const userId = user._id || user.id;
  const isTargetAdmin = user.role === "REPO_ADMIN";
  const isRepoAdmin = auth?.user?.role === "REPO_ADMIN";
  const canManage = isRepoAdmin && !isTargetAdmin;

  return (
    <div className="page create-company-page">
      <div className="create-company-header">
        <div>
          <h2>User Details</h2>
        </div>

        <button
          type="button"
          className="secondary-page-btn"
          onClick={() => navigate("/users")}
        >
          Back to Users
        </button>
      </div>

      <div className="create-company-form">
        <div className="create-company-card">
          <div className="users-actions" style={{ marginBottom: "20px" }}>
            <h3 style={{ margin: 0 }}>Profile Information</h3>
            <span
              className={`company-status company-status--${
                user.isActive ? "active" : "inactive"
              }`}
            >
              {user.isActive ? "Active" : "Inactive"}
            </span>
          </div>

          <div className="form-grid two-column">
            <div className="form-group">
              <label>Full Name</label>
              <input value={user.name || "-"} readOnly />
            </div>

            <div className="form-group">
              <label>Father&apos;s Name</label>
              <input value={user.fatherName || "-"} readOnly />
            </div>

            <div className="form-group">
              <label>Email</label>
              <input value={user.email || "-"} readOnly />
            </div>

            <div className="form-group">
              <label>Phone</label>
              <input value={user.phone || "-"} readOnly />
            </div>

            <div className="form-group">
              <label>Role</label>
              <input value={formatRepoRole(user.role)} readOnly />
            </div>

            <div className="form-group">
              <label>Blood Group</label>
              <span
                className={`blood-group-badge${user.bloodGroup ? "" : " empty"}`}
              >
                {user.bloodGroup || "-"}
              </span>
            </div>

            <div className="form-group full-width">
              <label>Address</label>
              <input value={user.address || "-"} readOnly />
            </div>

            <div className="form-group">
              <label>City</label>
              <input value={user.city || "-"} readOnly />
            </div>

            <div className="form-group">
              <label>State</label>
              <input value={user.state || "-"} readOnly />
            </div>

            <div className="form-group">
              <label>Pincode</label>
              <input value={user.pincode || "-"} readOnly />
            </div>

            <div className="form-group">
              <label>Account Status</label>
              <input value={user.isActive ? "Active" : "Inactive"} readOnly />
            </div>

            <div className="form-group">
              <label>User ID</label>
              <input value={userId || "-"} readOnly />
            </div>
          </div>
        </div>
        {(canManage || isRepoAdmin) && (
          <div className="create-company-actions">
            {canManage && (
              <button
                type="button"
                className={`company-btn ${
                  user.isActive ? "company-btn--block" : "company-btn--unblock"
                }`}
                onClick={handleToggleStatus}
              >
                {user.isActive ? (
                  <FiShieldOff aria-hidden />
                ) : (
                  <FiShield aria-hidden />
                )}
                <span>{user.isActive ? "Block User" : "Unblock User"}</span>
              </button>
            )}

            {isRepoAdmin && (
              <button
                type="button"
                className="company-btn company-btn--reset"
                onClick={handleResetPassword}
              >
                <FiKey aria-hidden />
                <span>Reset Password</span>
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
