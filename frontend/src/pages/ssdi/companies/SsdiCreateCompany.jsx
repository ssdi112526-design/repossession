import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import useAuth from "../../../hooks/useAuth";
import companyService from "../../../services/company.service";
import planService from "../../../services/plan.service";
import {
  buildPlansUrl,
  matchPlanFromKey,
  isValidPlanId,
} from "../../../utils/planNavigation";
import { SSDI_PLANS } from "../../../constants/ssdiPlans";
import "../../../styles/users.css";
import "../../../styles/plan-picker.css";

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

const CREATE_RETURN_PATH = "/ssdi/companies/create";

export default function SsdiCreateCompany() {
  const navigate = useNavigate();
  const location = useLocation();
  const { auth } = useAuth();

  const [form, setForm] = useState(initialForm);
  const [plans, setPlans] = useState([]);
  const [plansLoading, setPlansLoading] = useState(true);
  const [loading, setLoading] = useState(false);
  const [codeLoading, setCodeLoading] = useState(false);
  const [codeHint, setCodeHint] = useState("");
  const [error, setError] = useState("");
  const [createdCreds, setCreatedCreds] = useState(null);
  const [selectedPlanKey, setSelectedPlanKey] = useState("");

  useEffect(() => {
    const loadPlans = async () => {
      try {
        setPlansLoading(true);
        const res = await planService.getPlans(auth.token);
        const items =
          res?.data?.data?.plans || res?.data?.plans || res?.plans || [];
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

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const key =
      params.get("plan") ||
      location.state?.selectedPlanId ||
      "";

    if (!key || !isValidPlanId(key.toLowerCase())) {
      return;
    }

    const planKey = key.toLowerCase();
    setSelectedPlanKey(planKey);

    const matched = matchPlanFromKey(plans, planKey);
    if (matched) {
      setForm((prev) => ({ ...prev, planId: matched._id || matched.id }));
    }
  }, [location.search, location.state, plans]);

  useEffect(() => {
    const name = form.companyName.trim();

    if (name.length < 2) {
      setForm((prev) => ({ ...prev, companyCode: "" }));
      setCodeHint("");
      return undefined;
    }

    let cancelled = false;
    const timer = setTimeout(async () => {
      try {
        setCodeLoading(true);
        setCodeHint("");

        const res = await companyService.getNextCompanyCode(name, auth.token);
        const code =
          res?.data?.companyCode ||
          res?.data?.data?.companyCode ||
          res?.companyCode ||
          "";

        if (cancelled) return;

        setForm((prev) => ({ ...prev, companyCode: code }));
        const prefix = res?.data?.prefix || res?.data?.data?.prefix;
        setCodeHint(
          prefix
            ? `Auto-generated from name (${prefix} + serial from 1111)`
            : "Auto-generated from company name"
        );
      } catch (err) {
        if (!cancelled) {
          setForm((prev) => ({ ...prev, companyCode: "" }));
          setCodeHint(
            err?.response?.data?.message || "Could not generate company code"
          );
        }
      } finally {
        if (!cancelled) setCodeLoading(false);
      }
    }, 400);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [form.companyName, auth?.token]);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handlePlanDropdownChange = (e) => {
    const planKey = e.target.value;
    setSelectedPlanKey(planKey);

    if (!planKey) {
      setForm((prev) => ({ ...prev, planId: "" }));
      return;
    }

    const matched = matchPlanFromKey(plans, planKey);
    setForm((prev) => ({
      ...prev,
      planId: matched?._id || matched?.id || "",
    }));
  };

  const validateForm = () => {
    if (!form.companyName.trim()) return "Company name is required";
    if (!form.companyCode.trim()) {
      return "Company code is being generated — enter company name (min 2 letters)";
    }
    if (!form.email.trim()) return "Company email is required";
    if (!form.phone.trim()) return "Company phone is required";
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
    setSelectedPlanKey("");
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
              <label>Company Name *</label>
              <input
                name="companyName"
                placeholder="Enter company name"
                value={form.companyName}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label>Company Code *</label>
              <input
                name="companyCode"
                placeholder={
                  codeLoading ? "Generating code..." : "Enter company name first"
                }
                value={form.companyCode}
                readOnly
                className="input-readonly"
              />
              {codeLoading && (
                <p className="field-hint muted">Generating company code…</p>
              )}
              {!codeLoading && codeHint && (
                <p className="field-hint muted">{codeHint}</p>
              )}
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
              <label>Subscription Plan</label>
              {plansLoading ? (
                <input value="Loading plans..." readOnly />
              ) : (
                <div className="subscription-plan-field">
                  <select
                    id="subscriptionPlan"
                    name="subscriptionPlan"
                    value={selectedPlanKey}
                    onChange={handlePlanDropdownChange}
                  >
                    <option value="">Select subscription plan</option>
                    {SSDI_PLANS.map((plan) => (
                      <option key={plan.id} value={plan.id}>
                        {plan.name} — {plan.priceLabel} ({plan.userLimitLabel})
                      </option>
                    ))}
                  </select>
                  {selectedPlanKey && (
                    <Link
                      to={buildPlansUrl("/ssdi/plans", {
                        planId: selectedPlanKey,
                        returnTo: CREATE_RETURN_PATH,
                      })}
                      className="subscription-plan-view-link"
                    >
                      View{" "}
                      {SSDI_PLANS.find((p) => p.id === selectedPlanKey)?.name}{" "}
                      plan details →
                    </Link>
                  )}
                </div>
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

          <button
            type="submit"
            className="primary-page-btn"
            disabled={loading || codeLoading || !form.companyCode.trim()}
          >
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