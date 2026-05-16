import { useState } from "react";
import useAuth from "../../../hooks/useAuth";
import { repoCaseService } from "../../../services/repoCase.service";
import "../../../styles/uploadRecords.css";

const initialSingleForm = {
  bankName: "",
  branchName: "",
  customerName: "",
  mobileNumber: "",
  loanAccountNumber: "",
  vehicleNumber: "",
  addressLine1: "",
  city: "",
  state: "",
  remarks: "",
};

const initialExcelForm = {
  bankName: "",
  branchName: "",
  file: null,
};

export default function UploadRecords() {
  const { auth } = useAuth();

  const [activeTab, setActiveTab] = useState("single");

  const [singleForm, setSingleForm] = useState(initialSingleForm);
  const [excelForm, setExcelForm] = useState(initialExcelForm);

  const [singleLoading, setSingleLoading] = useState(false);
  const [excelLoading, setExcelLoading] = useState(false);

  const [singleError, setSingleError] = useState("");
  const [singleMessage, setSingleMessage] = useState("");

  const [excelError, setExcelError] = useState("");
  const [excelMessage, setExcelMessage] = useState("");

  const handleSingleChange = (e) => {
    const { name, value } = e.target;

    setSingleForm((prev) => ({
      ...prev,
      [name]: name === "vehicleNumber" ? value.toUpperCase() : value,
    }));
  };

  const handleExcelChange = (e) => {
    const { name, value, files } = e.target;

    setExcelForm((prev) => ({
      ...prev,
      [name]: name === "file" ? files?.[0] || null : value,
    }));
  };

  const validateSingleForm = () => {
    if (!singleForm.bankName.trim()) return "Bank name is required";
    if (!singleForm.branchName.trim()) return "Branch name is required";
    if (!singleForm.customerName.trim()) return "Customer name is required";
    if (!singleForm.mobileNumber.trim()) return "Mobile number is required";
    if (!singleForm.loanAccountNumber.trim()) return "Loan account number is required";
    if (!singleForm.vehicleNumber.trim()) return "Vehicle number is required";
    if (!singleForm.addressLine1.trim()) return "Address is required";
    if (!singleForm.city.trim()) return "City is required";
    if (!singleForm.state.trim()) return "State is required";
    return "";
  };

  const validateExcelForm = () => {
    if (!excelForm.bankName.trim()) return "Bank name is required";
    if (!excelForm.branchName.trim()) return "Branch name is required";
    if (!excelForm.file) return "Excel file is required";
    return "";
  };

  const handleSingleSubmit = async (e) => {
    e.preventDefault();
    setSingleLoading(true);
    setSingleError("");
    setSingleMessage("");

    const validationError = validateSingleForm();
    if (validationError) {
      setSingleError(validationError);
      setSingleLoading(false);
      return;
    }

    try {
      const payload = {
        bankName: singleForm.bankName.trim(),
        branchName: singleForm.branchName.trim(),
        customerName: singleForm.customerName.trim(),
        mobileNumber: singleForm.mobileNumber.trim(),
        loanAccountNumber: singleForm.loanAccountNumber.trim(),
        vehicleNumber: singleForm.vehicleNumber.trim(),
        addressLine1: singleForm.addressLine1.trim(),
        city: singleForm.city.trim(),
        state: singleForm.state.trim(),
        remarks: singleForm.remarks.trim(),
      };

      const response = await repoCaseService.createCase(payload, auth.token);
      const createdCase = response?.data || null;

      setSingleMessage(
        `Record created successfully${createdCase?.caseCode ? ` (${createdCase.caseCode})` : ""}`
      );
      setSingleForm(initialSingleForm);
    } catch (err) {
      setSingleError(err?.response?.data?.message || "Failed to create record");
    } finally {
      setSingleLoading(false);
    }
  };

  const handleExcelSubmit = async (e) => {
    e.preventDefault();
    setExcelLoading(true);
    setExcelError("");
    setExcelMessage("");

    const validationError = validateExcelForm();
    if (validationError) {
      setExcelError(validationError);
      setExcelLoading(false);
      return;
    }

    try {
      const formData = new FormData();
      formData.append("bankName", excelForm.bankName.trim());
      formData.append("branchName", excelForm.branchName.trim());
      formData.append("file", excelForm.file);

      const response = await repoCaseService.uploadCasesExcel(formData, auth.token);
      const batch = response?.data;

      setExcelMessage(
        `Upload completed. Total: ${batch?.totalRows || 0}, Success: ${batch?.successRows || 0}, Failed: ${batch?.failedRows || 0}, Duplicate: ${batch?.duplicateRows || 0}`
      );

      setExcelForm(initialExcelForm);

      const fileInput = document.getElementById("excelFileInput");
      if (fileInput) fileInput.value = "";
    } catch (err) {
      setExcelError(err?.response?.data?.message || "Failed to upload excel");
    } finally {
      setExcelLoading(false);
    }
  };

  return (
    <div className="ur-page">
      <div className="ur-header">
        <h1>Upload Records</h1>
        <div className="ur-sub">
          Create single repo records or upload excel files bank-wise and branch-wise.
        </div>
      </div>

      <div className="ur-tabs">
        <button
          className={`ur-tab-btn ${activeTab === "single" ? "active" : ""}`}
          type="button"
          onClick={() => setActiveTab("single")}
        >
          Single Entry
        </button>

        <button
          className={`ur-tab-btn ${activeTab === "excel" ? "active" : ""}`}
          type="button"
          onClick={() => setActiveTab("excel")}
        >
          Excel Upload
        </button>
      </div>

      {activeTab === "single" ? (
        <div className="ur-form-card">
          <form className="ur-form-grid" onSubmit={handleSingleSubmit}>
            <label className="ur-form-row">
              <div className="ur-label">Bank Name *</div>
              <input
                name="bankName"
                value={singleForm.bankName}
                onChange={handleSingleChange}
                placeholder="Enter bank name"
              />
            </label>

            <label className="ur-form-row">
              <div className="ur-label">Branch Name *</div>
              <input
                name="branchName"
                value={singleForm.branchName}
                onChange={handleSingleChange}
                placeholder="Enter branch name"
              />
            </label>

            <label className="ur-form-row">
              <div className="ur-label">Customer Name *</div>
              <input
                name="customerName"
                value={singleForm.customerName}
                onChange={handleSingleChange}
                placeholder="Enter customer name"
              />
            </label>

            <label className="ur-form-row">
              <div className="ur-label">Mobile Number *</div>
              <input
                name="mobileNumber"
                value={singleForm.mobileNumber}
                onChange={handleSingleChange}
                placeholder="Enter mobile number"
              />
            </label>

            <label className="ur-form-row">
              <div className="ur-label">Loan Account Number *</div>
              <input
                name="loanAccountNumber"
                value={singleForm.loanAccountNumber}
                onChange={handleSingleChange}
                placeholder="Enter loan account number"
              />
            </label>

            <label className="ur-form-row">
              <div className="ur-label">Vehicle Number *</div>
              <input
                name="vehicleNumber"
                value={singleForm.vehicleNumber}
                onChange={handleSingleChange}
                placeholder="Enter vehicle number"
              />
            </label>

            <label className="ur-form-row ur-form-row-full">
              <div className="ur-label">Address *</div>
              <input
                name="addressLine1"
                value={singleForm.addressLine1}
                onChange={handleSingleChange}
                placeholder="Enter address"
              />
            </label>

            <label className="ur-form-row">
              <div className="ur-label">City *</div>
              <input
                name="city"
                value={singleForm.city}
                onChange={handleSingleChange}
                placeholder="Enter city"
              />
            </label>

            <label className="ur-form-row">
              <div className="ur-label">State *</div>
              <input
                name="state"
                value={singleForm.state}
                onChange={handleSingleChange}
                placeholder="Enter state"
              />
            </label>

            <label className="ur-form-row ur-form-row-full">
              <div className="ur-label">Remarks</div>
              <textarea
                name="remarks"
                value={singleForm.remarks}
                onChange={handleSingleChange}
                placeholder="Enter remarks"
                rows="4"
              />
            </label>

            {singleError && <p className="ur-feedback ur-error">{singleError}</p>}
            {singleMessage && <p className="ur-feedback ur-success">{singleMessage}</p>}

            <div className="ur-form-actions">
              <button
                className="ur-btn ur-btn-secondary"
                type="button"
                onClick={() => setSingleForm(initialSingleForm)}
                disabled={singleLoading}
              >
                Reset
              </button>

              <button
                className="ur-btn ur-btn-primary"
                type="submit"
                disabled={singleLoading}
              >
                {singleLoading ? "Saving..." : "Save Record"}
              </button>
            </div>
          </form>
        </div>
      ) : (
        <div className="ur-form-card">
          <form className="ur-form-grid" onSubmit={handleExcelSubmit}>
            <label className="ur-form-row">
              <div className="ur-label">Bank Name *</div>
              <input
                name="bankName"
                value={excelForm.bankName}
                onChange={handleExcelChange}
                placeholder="Enter bank name"
              />
            </label>

            <label className="ur-form-row">
              <div className="ur-label">Branch Name *</div>
              <input
                name="branchName"
                value={excelForm.branchName}
                onChange={handleExcelChange}
                placeholder="Enter branch name"
              />
            </label>

            <label className="ur-form-row ur-form-row-full">
              <div className="ur-label">Excel File *</div>
              <input
                id="excelFileInput"
                type="file"
                name="file"
                accept=".xlsx,.xls"
                onChange={handleExcelChange}
              />
            </label>

            <div className="ur-note ur-form-row-full">
              Required excel columns:
              <strong>
                {" "}
                customerName, mobileNumber, loanAccountNumber, vehicleNumber, addressLine1, city, state
              </strong>
            </div>

            {excelError && <p className="ur-feedback ur-error">{excelError}</p>}
            {excelMessage && <p className="ur-feedback ur-success">{excelMessage}</p>}

            <div className="ur-form-actions">
              <button
                className="ur-btn ur-btn-secondary"
                type="button"
                onClick={() => {
                  setExcelForm(initialExcelForm);
                  const fileInput = document.getElementById("excelFileInput");
                  if (fileInput) fileInput.value = "";
                }}
                disabled={excelLoading}
              >
                Reset
              </button>

              <button
                className="ur-btn ur-btn-primary"
                type="submit"
                disabled={excelLoading}
              >
                {excelLoading ? "Uploading..." : "Upload Excel"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}