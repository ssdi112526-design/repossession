import { useCallback, useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import useAuth from "../../../hooks/useAuth";
import companyService from "../../../services/company.service";
import "../../../styles/users.css";

export default function SsdiCompanyDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { auth } = useAuth();

  const [company, setCompany] = useState(null);
  const [subscription, setSubscription] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadCompany = useCallback(async () => {
    if (!id || !auth?.token) return;

    try {
      setLoading(true);
      setError("");

      const res = await companyService.getCompanyById(id, auth.token);

      setCompany(res?.data?.company || res?.company || null);
      setSubscription(res?.data?.subscription || res?.subscription || null);
    } catch (err) {
      setError(err?.response?.data?.message || "Failed to load company details");
    } finally {
      setLoading(false);
    }
  }, [id, auth?.token]);

  useEffect(() => {
    loadCompany();
  }, [loadCompany]);

  const handleToggleStatus = async () => {
    if (!company) return;

    const companyId = company._id || company.id;
    const newStatus = company.status === "ACTIVE" ? "INACTIVE" : "ACTIVE";

    try {
      await companyService.updateCompany(
        companyId,
        { status: newStatus },
        auth.token
      );
      await loadCompany();
    } catch (err) {
      alert(err?.response?.data?.message || "Failed to update company status");
    }
  };

  const handleResetPassword = async () => {
    if (!company) return;

    const companyId = company._id || company.id;
    const newPassword = window.prompt("Enter new repo admin password:");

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
          company?.repoAdminUserId?.email || "-"
        }\nPassword: ${updatedPassword}`
      );
    } catch (err) {
      alert(err?.response?.data?.message || "Failed to reset password");
    }
  };

  const handleDelete = async () => {
    if (!company) return;

    const companyId = company._id || company.id;
    const confirmed = window.confirm(
      `Are you sure you want to delete "${company.companyName}"?`
    );

    if (!confirmed) return;

    try {
      await companyService.deleteCompany(companyId, auth.token);
      alert("Company deleted successfully");
      navigate("/ssdi/companies");
    } catch (err) {
      alert(err?.response?.data?.message || "Failed to delete company");
    }
  };

  if (loading) {
    return <div className="page">Loading company details...</div>;
  }

  if (error) {
    return (
      <div className="page">
        <p className="error-text">{error}</p>
      </div>
    );
  }

  if (!company) {
    return <div className="page">Company not found.</div>;
  }

  return (
    <div className="page create-company-page">
      <div className="create-company-header">
        <div>
          <h2>Company Details</h2>
          <p className="muted">
            View company profile, repo admin info, and subscription details.
          </p>
        </div>

        <button
          type="button"
          className="secondary-page-btn"
          onClick={() => navigate("/ssdi/companies")}
        >
          Back to Companies
        </button>
      </div>

      <div className="create-company-form">
        <div className="create-company-card">
          <div className="users-actions" style={{ marginBottom: "20px" }}>
            <h3 style={{ margin: 0 }}>Company Information</h3>

            <span
              style={{
                padding: "8px 12px",
                borderRadius: "999px",
                fontSize: "12px",
                fontWeight: 700,
                background: company.status === "ACTIVE" ? "#dcfce7" : "#fee2e2",
                color: company.status === "ACTIVE" ? "#166534" : "#b91c1c",
              }}
            >
              {company.status}
            </span>
          </div>

          <div className="form-grid two-column">
            <div className="form-group">
              <label>Company Code</label>
              <input value={company.companyCode || "-"} readOnly />
            </div>

            <div className="form-group">
              <label>Company Name</label>
              <input value={company.companyName || "-"} readOnly />
            </div>

            <div className="form-group">
              <label>Contact Person</label>
              <input value={company.contactPersonName || "-"} readOnly />
            </div>

            <div className="form-group">
              <label>Company Email</label>
              <input value={company.email || "-"} readOnly />
            </div>

            <div className="form-group">
              <label>Phone</label>
              <input value={company.phone || "-"} readOnly />
            </div>

            <div className="form-group">
              <label>Owner Name</label>
              <input value={company.ownerName || "-"} readOnly />
            </div>

            <div className="form-group">
              <label>GST Number</label>
              <input value={company.gstNumber || "-"} readOnly />
            </div>

            <div className="form-group">
              <label>Aadhaar Number</label>
              <input value={company.aadhaarNumber || "-"} readOnly />
            </div>

            <div className="form-group full-width">
              <label>Address</label>
              <input value={company.address || "-"} readOnly />
            </div>
          </div>
        </div>

        <div className="create-company-card">
          <h3>Repo Admin Information</h3>

          <div className="form-grid two-column">
            <div className="form-group">
              <label>Admin Name</label>
              <input value={company?.repoAdminUserId?.name || "-"} readOnly />
            </div>

            <div className="form-group">
              <label>Admin Email</label>
              <input value={company?.repoAdminUserId?.email || "-"} readOnly />
            </div>

            <div className="form-group">
              <label>Admin Role</label>
              <input value={company?.repoAdminUserId?.role || "REPO_ADMIN"} readOnly />
            </div>

            <div className="form-group">
              <label>Company Status</label>
              <input value={company.status || "-"} readOnly />
            </div>
          </div>
        </div>

        <div className="create-company-card">
          <h3>Subscription Information</h3>

          <div className="form-grid two-column">
            <div className="form-group">
              <label>Plan Name</label>
              <input value={subscription?.planId?.name || "-"} readOnly />
            </div>

            <div className="form-group">
              <label>Subscription Status</label>
              <input value={subscription?.status || "-"} readOnly />
            </div>

            <div className="form-group">
              <label>Payment Status</label>
              <input value={subscription?.paymentStatus || "-"} readOnly />
            </div>

            <div className="form-group">
              <label>Start Date</label>
              <input
                value={
                  subscription?.startDate
                    ? new Date(subscription.startDate).toLocaleDateString()
                    : "-"
                }
                readOnly
              />
            </div>

            <div className="form-group">
              <label>End Date</label>
              <input
                value={
                  subscription?.endDate
                    ? new Date(subscription.endDate).toLocaleDateString()
                    : "-"
                }
                readOnly
              />
            </div>
          </div>
        </div>

        <div className="create-company-actions">
          <button
            type="button"
            className="secondary-page-btn"
            onClick={handleToggleStatus}
          >
            {company.status === "ACTIVE" ? "Block Company" : "Unblock Company"}
          </button>

          <button
            type="button"
            className="secondary-page-btn"
            onClick={handleResetPassword}
          >
            Reset Repo Admin Password
          </button>

          <button
            type="button"
            className="primary-page-btn"
            onClick={handleDelete}
            style={{ background: "#dc2626" }}
          >
            Delete Company
          </button>
        </div>
      </div>
    </div>
  );
}