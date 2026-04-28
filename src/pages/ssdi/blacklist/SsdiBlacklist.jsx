import { useCallback, useEffect, useState } from "react";
import useAuth from "../../../hooks/useAuth";
import companyService from "../../../services/company.service";
import "../../../styles/users.css";

export default function SsdiBlacklist() {
  const { auth } = useAuth();
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadBlockedCompanies = useCallback(async () => {
    if (!auth?.token) return;

    try {
      setLoading(true);
      setError("");

      const res = await companyService.getCompanies(auth.token, {
        status: "INACTIVE",
      });

      setCompanies(res?.data?.items || res?.items || []);
    } catch (err) {
      setError(err?.response?.data?.message || "Failed to load blacklist");
    } finally {
      setLoading(false);
    }
  }, [auth?.token]);

  const handleUnblock = async (companyId) => {
    try {
      await companyService.updateCompany(
        companyId,
        { status: "ACTIVE" },
        auth.token
      );
      await loadBlockedCompanies();
    } catch (err) {
      alert(err?.response?.data?.message || "Failed to unblock company");
    }
  };

  useEffect(() => {
    loadBlockedCompanies();
  }, [loadBlockedCompanies]);

  return (
    <div className="page">
      <h2>Blocked Companies (SSDI Blacklist)</h2>

      {error && <p className="error-text">{error}</p>}

      {loading ? (
        <p>Loading blocked companies...</p>
      ) : (
        <table className="users-table">
          <thead>
            <tr>
              <th>Code</th>
              <th>Name</th>
              <th>Email</th>
              <th>Phone</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>

          <tbody>
            {companies.length === 0 ? (
              <tr>
                <td colSpan="6">No blocked companies</td>
              </tr>
            ) : (
              companies.map((company) => {
                const companyId = company._id || company.id;

                return (
                  <tr key={companyId}>
                    <td>{company.companyCode || "-"}</td>
                    <td>{company.companyName || "-"}</td>
                    <td>{company.email || "-"}</td>
                    <td>{company.phone || "-"}</td>
                    <td>{company.status || "-"}</td>
                    <td>
                      <button
                        type="button"
                        onClick={() => handleUnblock(companyId)}
                      >
                        Unblock
                      </button>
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