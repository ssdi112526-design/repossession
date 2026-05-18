import { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import useAuth from "../../../hooks/useAuth";
import { repoCaseService } from "../../../services/repoCase.service";
import confirmationService from "../../../services/confirmation.service";
import "../../../styles/detailsView.css";

const formatDateTime = (value) => {
  if (!value) return "-";
  try {
    return new Date(value).toLocaleString();
  } catch {
    return "-";
  }
};

export default function DetailsView() {
  const { auth } = useAuth();
  const [searchParams] = useSearchParams();

  const caseId = searchParams.get("id");
  const canSendConfirmation =
    auth?.user?.role === "REPO_STAFF" || auth?.user?.role === "REPO_VIEWER";

  const [caseData, setCaseData] = useState(null);
  const [remarkText, setRemarkText] = useState("");
  const [confirmationNote, setConfirmationNote] = useState("");
  const [confirmationFiles, setConfirmationFiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [savingRemark, setSavingRemark] = useState(false);
  const [sendingConfirmation, setSendingConfirmation] = useState(false);
  const [error, setError] = useState("");

  const loadCase = useCallback(async () => {
    if (!auth?.token || !caseId) {
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError("");

      const res = await repoCaseService.getCaseById(caseId, auth.token);
      setCaseData(res?.data || null);
    } catch (err) {
      setError(err?.response?.data?.message || "Failed to load case details");
      setCaseData(null);
    } finally {
      setLoading(false);
    }
  }, [auth?.token, caseId]);

  useEffect(() => {
    loadCase();
  }, [loadCase]);

  const handleAddRemark = async () => {
    const text = remarkText.trim();

    if (!text) {
      alert("Please enter remark text");
      return;
    }

    try {
      setSavingRemark(true);
      await repoCaseService.addRemark(caseId, text, auth.token);
      setRemarkText("");
      await loadCase();
    } catch (err) {
      alert(err?.response?.data?.message || "Failed to add remark");
    } finally {
      setSavingRemark(false);
    }
  };

  const handleSendConfirmation = async () => {
    if (!caseData?._id) return;

    if (!confirmationFiles.length) {
      alert("Please upload at least one vehicle photo.");
      return;
    }

    try {
      setSendingConfirmation(true);

      const formData = new FormData();
      formData.append("caseId", caseData._id);
      formData.append("requestNote", confirmationNote);

      confirmationFiles.forEach((file) => {
        formData.append("photos", file);
      });

      await confirmationService.create(formData, auth.token);

      setConfirmationNote("");
      setConfirmationFiles([]);
      alert("Confirmation request sent to admin successfully.");
    } catch (err) {
      alert(err?.response?.data?.message || "Failed to send confirmation request");
    } finally {
      setSendingConfirmation(false);
    }
  };

  if (!caseId) {
    return (
      <div className="details-card">
        <h2 className="details-title">Details View</h2>
        <p>Please open this screen from Find Vehicles to view case details.</p>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="details-card">
        <h2 className="details-title">Details View</h2>
        <p>Loading case details...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="details-card">
        <h2 className="details-title">Details View</h2>
        <p className="error-text">{error}</p>
      </div>
    );
  }

  if (!caseData) {
    return (
      <div className="details-card">
        <h2 className="details-title">Details View</h2>
        <p>Case not found.</p>
      </div>
    );
  }

  return (
    <div className="details-page">
      <div className="details-card">
        <h2 className="details-title">Case Details</h2>

        <div className="details-grid">
          <div className="details-item">
            <span className="details-label">Case Code</span>
            <div className="details-value">{caseData.caseCode || "-"}</div>
          </div>

          <div className="details-item">
            <span className="details-label">Customer Name</span>
            <div className="details-value">{caseData.customerName || "-"}</div>
          </div>

          <div className="details-item">
            <span className="details-label">Vehicle Number</span>
            <div className="details-value">{caseData.vehicleNumber || "-"}</div>
          </div>

          <div className="details-item">
            <span className="details-label">Loan Account Number</span>
            <div className="details-value">{caseData.loanAccountNumber || "-"}</div>
          </div>

          <div className="details-item">
            <span className="details-label">Bank Name</span>
            <div className="details-value">{caseData.bankName || "-"}</div>
          </div>

          <div className="details-item">
            <span className="details-label">Branch Name</span>
            <div className="details-value">{caseData.branchName || "-"}</div>
          </div>

          <div className="details-item">
            <span className="details-label">Mobile Number</span>
            <div className="details-value">{caseData.mobileNumber || "-"}</div>
          </div>

          <div className="details-item">
            <span className="details-label">Assigned User</span>
            <div className="details-value">{caseData?.assignedToUserId?.name || "-"}</div>
          </div>

          <div className="details-item">
            <span className="details-label">Repo Status</span>
            <div className="details-value">{caseData.repoStatus || "-"}</div>
          </div>

          <div className="details-item">
            <span className="details-label">Confirmation Status</span>
            <div className="details-value">{caseData.confirmationStatus || "-"}</div>
          </div>

          <div className="details-item">
            <span className="details-label">Pending Confirmation</span>
            <div className="details-value">
              {caseData.repoStatus === "PENDING_CONFIRMATION" || caseData.confirmationStatus === "PENDING"
                ? "Yes"
                : "No"}
            </div>
          </div>

          <div className="details-item">
            <span className="details-label">OTP Status</span>
            <div className="details-value">{caseData.otpStatus || "-"}</div>
          </div>

          <div className="details-item">
            <span className="details-label">Blacklist Status</span>
            <div className="details-value">{caseData.blacklistStatus || "-"}</div>
          </div>

          <div className="details-item full">
            <span className="details-label">Address</span>
            <div className="details-value">
              {[
                caseData.addressLine1,
                caseData.addressLine2,
                caseData.city,
                caseData.district,
                caseData.state,
                caseData.pincode,
              ]
                .filter(Boolean)
                .join(", ") || "-"}
            </div>
          </div>

          <div className="details-item full">
            <span className="details-label">Field Notes</span>
            <div className="details-value">{caseData.fieldNotes || "-"}</div>
          </div>

          <div className="details-item">
            <span className="details-label">Last Action</span>
            <div className="details-value">{formatDateTime(caseData.lastActionAt)}</div>
          </div>

          <div className="details-item">
            <span className="details-label">Created At</span>
            <div className="details-value">{formatDateTime(caseData.createdAt)}</div>
          </div>
        </div>
      </div>

      {canSendConfirmation && (
        <div className="details-card">
          <h3 className="details-section-title">Send Confirmation Request</h3>

          <div className="details-remark-box">
            <textarea
              value={confirmationNote}
              onChange={(e) => setConfirmationNote(e.target.value)}
              rows={4}
              placeholder="Enter field note / live situation note for admin"
            />
          </div>

          <div className="details-file-upload">
            <input
              type="file"
              multiple
              accept="image/*"
              className="details-file-input"
              onChange={(e) => setConfirmationFiles(Array.from(e.target.files || []))}
            />
            {confirmationFiles.length > 0 && (
              <p className="details-file-count">
                {confirmationFiles.length} photo(s) selected
              </p>
            )}
          </div>

          <button
            className="details-btn"
            onClick={handleSendConfirmation}
            disabled={sendingConfirmation}
          >
            {sendingConfirmation ? "Sending..." : "Send to Admin"}
          </button>
        </div>
      )}

      <div className="details-card">
        <h3 className="details-section-title">Add Remark</h3>

        <div className="details-remark-box">
          <textarea
            value={remarkText}
            onChange={(e) => setRemarkText(e.target.value)}
            rows={4}
            placeholder="Enter field remark / admin note"
          />
        </div>

        <button
          className="details-btn"
          onClick={handleAddRemark}
          disabled={savingRemark}
        >
          {savingRemark ? "Saving..." : "Add Remark"}
        </button>
      </div>

      <div className="details-card">
        <h3 className="details-section-title">Remarks</h3>

        {!caseData.remarks || caseData.remarks.length === 0 ? (
          <p>No remarks added yet.</p>
        ) : (
          <ul className="remarks-list">
            {caseData.remarks.map((remark, index) => (
              <li key={`${remark.createdAt}-${index}`} className="remarks-item">
                <div className="remarks-author">{remark.addedByName || "User"}</div>
                <div className="remarks-text">{remark.text}</div>
                <div className="remarks-time">
                  {remark.createdAt ? new Date(remark.createdAt).toLocaleString() : "-"}
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}