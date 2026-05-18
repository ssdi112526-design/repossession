import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  FiEye,
  FiKey,
  FiSearch,
  FiShield,
  FiShieldOff,
} from "react-icons/fi";
import useAuth from "../../../hooks/useAuth";
import { repoUserService } from "../../../services/repoUser.service";
import { formatRepoRole } from "../../../constants/repoRoles";
import "../../../styles/users.css";

export default function Users() {
  const { auth } = useAuth();
  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [users, setUsers] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedQuery(searchQuery), 350);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  const loadUsers = useCallback(async () => {
    if (!auth?.token) return;

    try {
      setLoading(true);
      setError("");

      const params = {};
      if (debouncedQuery.trim()) params.q = debouncedQuery.trim();

      const res = await repoUserService.getUsers(auth.token, params);
      const list = res?.data || res?.users || [];
      setUsers(Array.isArray(list) ? list : []);
    } catch (err) {
      setError(err?.response?.data?.message || "Failed to load users");
      setUsers([]);
    } finally {
      setLoading(false);
    }
  }, [auth?.token, debouncedQuery]);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  const handleToggleStatus = async (user) => {
    const userId = user._id || user.id;
    const nextStatus = !user.isActive;

    try {
      await repoUserService.changeUserStatus(userId, nextStatus, auth.token);
      await loadUsers();
    } catch (err) {
      alert(err?.response?.data?.message || "Failed to update user status");
    }
  };

  const handleResetPassword = async (user) => {
    const userId = user._id || user.id;
    const newPassword = window.prompt(`Enter new password for ${user.name}:`);

    if (!newPassword) return;

    try {
      await repoUserService.resetUserPassword(userId, newPassword, auth.token);
      alert("Password reset successful");
    } catch (err) {
      alert(err?.response?.data?.message || "Failed to reset password");
    }
  };

  const isRepoAdmin = auth?.user?.role === "REPO_ADMIN";

  return (
    <div className="page companies-page">
      <div className="users-actions">
        <h2>Users</h2>

        {isRepoAdmin && (
          <Link to="/users/create">
            <button type="button">+ Create User</button>
          </Link>
        )}
      </div>

      <div className="company-search-panel company-search-panel--simple">
        <div className="company-search-bar">
          <FiSearch className="company-search-icon" aria-hidden />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by name, email, phone, or role..."
            aria-label="Search users"
          />
        </div>
      </div>

      {error && <p className="error-text">{error}</p>}

      {loading ? (
        <p>Loading users...</p>
      ) : (
        <div className="company-table-wrap">
          <table className="users-table excel-grid-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Phone</th>
                <th>Role</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {users.length === 0 ? (
                <tr>
                  <td colSpan="6">No users match your search.</td>
                </tr>
              ) : (
                users.map((user) => {
                  const userId = user._id || user.id;
                  const isAdmin = user.role === "REPO_ADMIN";

                  return (
                    <tr key={userId}>
                      <td>{user.name || "-"}</td>
                      <td>{user.email || "-"}</td>
                      <td>{user.phone || "-"}</td>
                      <td>{formatRepoRole(user.role)}</td>
                      <td>
                        <span
                          className={`company-status company-status--${
                            user.isActive ? "active" : "inactive"
                          }`}
                        >
                          {user.isActive ? "Active" : "Inactive"}
                        </span>
                      </td>
                      <td className="company-actions-td">
                        <div className="company-actions-cell">
                          <Link
                            to={`/users/${userId}`}
                            className="company-btn company-btn--view"
                          >
                            <FiEye aria-hidden />
                            <span>View</span>
                          </Link>

                          {!isAdmin && isRepoAdmin && (
                            <>
                              <button
                                type="button"
                                className={`company-btn ${
                                  user.isActive
                                    ? "company-btn--block"
                                    : "company-btn--unblock"
                                }`}
                                onClick={() => handleToggleStatus(user)}
                              >
                                {user.isActive ? (
                                  <FiShieldOff aria-hidden />
                                ) : (
                                  <FiShield aria-hidden />
                                )}
                                <span>
                                  {user.isActive ? "Block" : "Unblock"}
                                </span>
                              </button>

                              <button
                                type="button"
                                className="company-btn company-btn--reset"
                                onClick={() => handleResetPassword(user)}
                              >
                                <FiKey aria-hidden />
                                <span>Reset Password</span>
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
