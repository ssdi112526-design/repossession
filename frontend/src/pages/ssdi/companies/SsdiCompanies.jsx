import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { FiEye, FiKey, FiSearch, FiShield, FiShieldOff, FiTrash2 } from "react-icons/fi";
import useAuth from "../../../hooks/useAuth";
import companyService from "../../../services/company.service";
import "../../../styles/users.css";

export default function SsdiCompanies() {
  const { auth } = useAuth();

  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedQuery(searchQuery), 350);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  const loadCompanies = useCallback(async () => {
    if (!auth?.token) return;

    try {
      setLoading(true);
      setError("");

      const params = { page: 1, limit: 50 };
      if (debouncedQuery.trim()) params.q = debouncedQuery.trim();

      const res = await companyService.getCompanies(auth.token, params);
      const items = res?.data?.items || res?.items || [];
      setCompanies(Array.isArray(items) ? items : []);
    } catch (err) {
      setError(err?.response?.data?.message || "Failed to load companies");
      setCompanies([]);
    } finally {
      setLoading(false);
    }
  }, [auth?.token, debouncedQuery]);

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
    <div className="page companies-page">
      <div className="users-actions">
        <h2>Repo Companies</h2>

        <Link to="/ssdi/companies/create">
          <button type="button">+ Create Company</button>
        </Link>
      </div>

      <div className="company-search-panel company-search-panel--simple">
        <div className="company-search-bar">
          <FiSearch className="company-search-icon" aria-hidden />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by code, company name, email, or phone..."
            aria-label="Search companies"
          />
        </div>
      </div>

      {error && <p className="error-text">{error}</p>}

      {loading ? (
        <p>Loading companies...</p>
      ) : (
        <div className="company-table-wrap">
          <table className="users-table excel-grid-table">
            <thead>
              <tr>
                <th>Code</th>
                <th>Company name</th>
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
                  <td colSpan="7">No companies match your search.</td>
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
                          className={`company-status company-status--${(
                            company.status || ""
                          ).toLowerCase()}`}
                        >
                          {company.status || "-"}
                        </span>
                      </td>
                      <td>{company?.repoAdminUserId?.email || "-"}</td>
                      <td className="company-actions-td">
                        <div className="company-actions-cell">
                          <Link
                            to={`/ssdi/companies/${companyId}`}
                            className="company-btn company-btn--view"
                          >
                            <FiEye aria-hidden />
                            <span>View</span>
                          </Link>

                          <button
                            type="button"
                            className={`company-btn ${
                              company.status === "ACTIVE"
                                ? "company-btn--block"
                                : "company-btn--unblock"
                            }`}
                            onClick={() => toggleStatus(company)}
                          >
                            {company.status === "ACTIVE" ? (
                              <FiShieldOff aria-hidden />
                            ) : (
                              <FiShield aria-hidden />
                            )}
                            <span>
                              {company.status === "ACTIVE" ? "Block" : "Unblock"}
                            </span>
                          </button>

                          <button
                            type="button"
                            className="company-btn company-btn--reset"
                            onClick={() => handleResetPassword(company)}
                          >
                            <FiKey aria-hidden />
                            <span>Reset Password</span>
                          </button>

                          <button
                            type="button"
                            className="company-btn company-btn--delete"
                            onClick={() => handleDelete(company)}
                          >
                            <FiTrash2 aria-hidden />
                            <span>Delete</span>
                          </button>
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
