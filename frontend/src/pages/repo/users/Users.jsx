import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import useAuth from "../../../hooks/useAuth";
import { repoUserService } from "../../../services/repoUser.service";
import "../../../styles/users.css";

export default function Users() {
  const { auth } = useAuth();
  const [users, setUsers] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const loadUsers = useCallback(async () => {
    if (!auth?.token) return;

    try {
      setLoading(true);
      setError("");

      const res = await repoUserService.getUsers(auth.token);
      setUsers(res?.data || res?.users || []);
    } catch (err) {
      setError(err?.response?.data?.message || "Failed to load users");
    } finally {
      setLoading(false);
    }
  }, [auth?.token]);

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

  return (
    <div className="page">
      <div className="users-actions">
        <h2>Users</h2>

        {auth?.user?.role === "REPO_ADMIN" && (
          <Link to="/users/create">
            <button type="button">+ Create User</button>
          </Link>
        )}
      </div>

      {error && <p className="error-text">{error}</p>}

      {loading ? (
        <p>Loading users...</p>
      ) : (
        <table className="users-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Role</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>

          <tbody>
            {users.length === 0 ? (
              <tr>
                <td colSpan="5">No users found</td>
              </tr>
            ) : (
              users.map((user) => {
                const userId = user._id || user.id;
                const isAdmin = user.role === "REPO_ADMIN";

                return (
                  <tr key={userId}>
                    <td>{user.name || "-"}</td>
                    <td>{user.email || "-"}</td>
                    <td>{user.role || "-"}</td>
                    <td>
                      <span
                        style={{
                          fontWeight: 600,
                          color: user.isActive ? "#16a34a" : "#dc2626",
                        }}
                      >
                        {user.isActive ? "Active" : "Inactive"}
                      </span>
                    </td>
                    <td>
                      <div
                        style={{
                          display: "flex",
                          gap: "8px",
                          flexWrap: "wrap",
                        }}
                      >
                        <Link to={`/users/${userId}`}>
                          <button type="button">View</button>
                        </Link>

                        {!isAdmin && auth?.user?.role === "REPO_ADMIN" && (
                          <>
                            <button
                              type="button"
                              onClick={() => handleToggleStatus(user)}
                            >
                              {user.isActive ? "Block" : "Unblock"}
                            </button>

                            <button
                              type="button"
                              onClick={() => handleResetPassword(user)}
                            >
                              Reset Password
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
      )}
    </div>
  );
}