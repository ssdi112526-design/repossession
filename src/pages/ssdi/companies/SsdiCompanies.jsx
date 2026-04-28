import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import useAuth from "../../../hooks/useAuth";
import companyService from "../../../services/company.service";




import "../../../styles/users.css";

export default function SsdiCompanies() {
  const { auth } = useAuth();

  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadCompanies = useCallback(async () => {
    if (!auth?.token) return;

    try {
      setLoading(true);
      setError("");

      const res = await companyService.getCompanies(auth.token);
      const items = res?.data?.items || res?.items || [];
      setCompanies(Array.isArray(items) ? items : []);
    } catch (err) {
      setError(err?.response?.data?.message || "Failed to load companies");
    } finally {
      setLoading(false);
    }
  }, [auth?.token]);

  useEffect(() => {
    loadCompanies();
  }, [loadCompanies]);

  const toggleStatus = async (company) => {
    const companyId = company?._id || company?.id;
    const newStatus = company.status === "ACTIVE" ? "INACTIVE" : "ACTIVE";

    try {
      await companyService.updateCompany(
        companyId,
        { status: newStatus },
        auth.token
      );
      await loadCompanies();
    } catch (err) {
      alert(err?.response?.data?.message || "Failed to update company status");
    }
  };

  const handleDelete = async (company) => {
    const companyId = company?._id || company?.id;

    if (!window.confirm(`Delete "${company.companyName}"?`)) return;

    try {
      await companyService.deleteCompany(companyId, auth.token);
      await loadCompanies();
    } catch (err) {
      alert(err?.response?.data?.message || "Failed to delete company");
    }
  };

  const handleResetPassword = async (company) => {
    const companyId = company?._id || company?.id;
    const newPassword = window.prompt(
      `Enter new password for ${company.companyName}:`
    );

    if (!newPassword) return;

    try {
      const res = await companyService.resetRepoAdminPassword(
        companyId,
        newPassword,
        auth.token
      );

      const updatedPassword = res?.data?.repoAdmin?.password || newPassword;

      alert(
        `Repo admin password updated successfully.\n\nEmail: ${
          company?.repoAdminUserId?.email || "N/A"
        }\nPassword: ${updatedPassword}`
      );
    } catch (err) {
      alert(err?.response?.data?.message || "Failed to reset password");
    }
  };

  return (
    <div className="page">
      <div className="users-actions">
        <h2>Repo Companies</h2>

        <Link to="/ssdi/companies/create">
          <button type="button">+ Create Company</button>
        </Link>
      </div>

      {error && <p className="error-text">{error}</p>}

      {loading ? (
        <p>Loading companies...</p>
      ) : (
        <table className="users-table">
          <thead>
            <tr>
              <th>Code</th>
              <th>Name</th>
              <th>Email</th>
              <th>Phone</th>
              <th>Status</th>
              <th>Repo Admin</th>
              <th>Actions</th>
            </tr>
          </thead>

          <tbody>
            {companies.length === 0 ? (
              <tr>
                <td colSpan="7">No companies found</td>
              </tr>
            ) : (
              companies.map((company) => {
                const companyId = company?._id || company?.id;

                return (
                  <tr key={companyId}>
                    <td>{company.companyCode || "-"}</td>
                    <td>{company.companyName || "-"}</td>
                    <td>{company.email || "-"}</td>
                    <td>{company.phone || "-"}</td>
                    <td>
                      <span
                        style={{
                          fontWeight: 600,
                          color:
                            company.status === "ACTIVE" ? "#16a34a" : "#dc2626",
                        }}
                      >
                        {company.status || "-"}
                      </span>
                    </td>
                    <td>{company?.repoAdminUserId?.email || "-"}</td>
                    <td>
                      <div
                        style={{
                          display: "flex",
                          gap: "8px",
                          flexWrap: "wrap",
                        }}
                      >
                        <Link to={`/ssdi/companies/${companyId}`}>
                          <button type="button">View</button>
                        </Link>

                        <button
                          type="button"
                          onClick={() => toggleStatus(company)}
                        >
                          {company.status === "ACTIVE" ? "Block" : "Unblock"}
                        </button>

                        <button
                          type="button"
                          onClick={() => handleResetPassword(company)}
                        >
                          Reset Password
                        </button>

                        <button
                          type="button"
                          onClick={() => handleDelete(company)}
                          style={{
                            background: "#fee2e2",
                            color: "#b91c1c",
                            border: "1px solid #fecaca",
                          }}
                        >
                          Delete
                        </button>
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