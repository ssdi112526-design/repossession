import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import useAuth from "../../../hooks/useAuth";
import companyService from "../../../services/company.service";
import planService from "../../../services/plan.service";
import "../../../styles/users.css";

const initialForm = {
  companyCode: "",
  companyName: "",
  contactPersonName: "",
  email: "",
  phone: "",
  address: "",
  ownerName: "",
  gstNumber: "",
  aadhaarNumber: "",
  planId: "",
  adminName: "",
  adminEmail: "",
  adminPassword: "",
};

export default function SsdiCreateCompany() {
  const navigate = useNavigate();
  const { auth } = useAuth();

  const [form, setForm] = useState(initialForm);
  const [plans, setPlans] = useState([]);
  const [plansLoading, setPlansLoading] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [createdCreds, setCreatedCreds] = useState(null);

  useEffect(() => {
    const loadPlans = async () => {
      try {
        setPlansLoading(true);
        const res = await planService.getPlans(auth.token);
        const items = res?.data?.plans || res?.plans || [];
        setPlans(Array.isArray(items) ? items : []);
      } catch (err) {
        setPlans([]);
      } finally {
        setPlansLoading(false);
      }
    };

    if (auth?.token) {
      loadPlans();
    }
  }, [auth?.token]);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const validateForm = () => {
    if (!form.companyCode.trim()) return "Company code is required";
    if (!form.companyName.trim()) return "Company name is required";
    if (!form.email.trim()) return "Company email is required";
    if (!form.phone.trim()) return "Company phone is required";
    if (!form.planId) return "Please select a plan";
    if (!form.adminName.trim()) return "Repo admin name is required";
    if (!form.adminEmail.trim()) return "Repo admin email is required";
    if (!form.adminPassword.trim()) return "Repo admin password is required";
    if (form.adminPassword.trim().length < 6) {
      return "Repo admin password must be at least 6 characters";
    }
    return "";
  };

  const resetForm = () => {
    setForm(initialForm);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setCreatedCreds(null);

    const validationError = validateForm();
    if (validationError) {
      setError(validationError);
      return;
    }

    setLoading(true);

    try {
      const payload = {
        ...form,
        companyCode: form.companyCode.trim(),
        companyName: form.companyName.trim(),
        contactPersonName: form.contactPersonName.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        address: form.address.trim(),
        ownerName: form.ownerName.trim(),
        gstNumber: form.gstNumber.trim(),
        aadhaarNumber: form.aadhaarNumber.trim(),
        adminName: form.adminName.trim(),
        adminEmail: form.adminEmail.trim(),
        adminPassword: form.adminPassword,
      };

      const res = await companyService.createCompany(payload, auth.token);

      const repoAdmin =
        res?.data?.repoAdmin ||
        res?.repoAdmin ||
        {
          email: payload.adminEmail,
          password: payload.adminPassword,
        };

      setCreatedCreds(repoAdmin);
      resetForm();
      alert("Company created successfully");
    } catch (err) {
      setError(err?.response?.data?.message || "Failed to create company");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page create-company-page">
      <div className="create-company-header">
        <div>
          <h2>Create Repo Company</h2>
          <p className="muted">
            Create company profile, assign plan, and generate repo admin login.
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

      <form className="create-company-form" onSubmit={handleSubmit}>
        <div className="create-company-card">
          <h3>Company Details</h3>

          <div className="form-grid two-column">
            <div className="form-group">
              <label>Company Code *</label>
              <input
                name="companyCode"
                placeholder="Enter company code"
                value={form.companyCode}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label>Company Name *</label>
              <input
                name="companyName"
                placeholder="Enter company name"
                value={form.companyName}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label>Contact Person Name</label>
              <input
                name="contactPersonName"
                placeholder="Enter contact person name"
                value={form.contactPersonName}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label>Company Email *</label>
              <input
                type="email"
                name="email"
                placeholder="Enter company email"
                value={form.email}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label>Company Phone *</label>
              <input
                name="phone"
                placeholder="Enter company phone"
                value={form.phone}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label>Owner Name</label>
              <input
                name="ownerName"
                placeholder="Enter owner name"
                value={form.ownerName}
                onChange={handleChange}
              />
            </div>

            <div className="form-group full-width">
              <label>Address</label>
              <input
                name="address"
                placeholder="Enter company address"
                value={form.address}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label>GST Number</label>
              <input
                name="gstNumber"
                placeholder="Enter GST number"
                value={form.gstNumber}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label>Aadhaar Number</label>
              <input
                name="aadhaarNumber"
                placeholder="Enter Aadhaar number"
                value={form.aadhaarNumber}
                onChange={handleChange}
              />
            </div>

            <div className="form-group full-width">
              <label>Subscription Plan *</label>
              {plansLoading ? (
                <input value="Loading plans..." readOnly />
              ) : (
                <select name="planId" value={form.planId} onChange={handleChange}>
                  <option value="">Select Plan</option>
                  {plans.map((plan) => (
                    <option key={plan._id} value={plan._id}>
                      {plan.name} - {plan.durationMonths} Month(s)
                    </option>
                  ))}
                </select>
              )}
            </div>
          </div>
        </div>

        <div className="create-company-card">
          <h3>Repo Admin Credentials</h3>

          <div className="form-grid two-column">
            <div className="form-group">
              <label>Admin Name *</label>
              <input
                name="adminName"
                placeholder="Enter repo admin name"
                value={form.adminName}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label>Admin Email *</label>
              <input
                type="email"
                name="adminEmail"
                placeholder="Enter repo admin email"
                value={form.adminEmail}
                onChange={handleChange}
              />
            </div>

            <div className="form-group full-width">
              <label>Admin Password *</label>
              <input
                type="password"
                name="adminPassword"
                placeholder="Enter repo admin password"
                value={form.adminPassword}
                onChange={handleChange}
              />
            </div>
          </div>
        </div>

        {error && <p className="error-text">{error}</p>}

        <div className="create-company-actions">
          <button
            type="button"
            className="secondary-page-btn"
            onClick={() => resetForm()}
            disabled={loading}
          >
            Reset
          </button>

          <button type="submit" className="primary-page-btn" disabled={loading}>
            {loading ? "Creating..." : "Create Company"}
          </button>
        </div>
      </form>

      {createdCreds && (
        <div className="created-credentials-card">
          <h3>Repo Admin Credentials Generated</h3>
          <p>
            <strong>Email:</strong> {createdCreds.email || form.adminEmail}
          </p>
          <p>
            <strong>Password:</strong> {createdCreds.password || "Saved in backend"}
          </p>
        </div>
      )}
    </div>
  );
}