import { useCallback, useEffect, useState } from "react";
import useAuth from "../../../hooks/useAuth";
import confirmationService from "../../../services/confirmation.service";
import "../../../styles/users.css";

const imageBaseUrl = "http://65.0.94.183:5000/uploads";

export default function Confirmation() {
  const { auth } = useAuth();
  const isRepoAdmin = auth?.user?.role === "REPO_ADMIN";

  const [confirmations, setConfirmations] = useState([]);
  const [statusFilter, setStatusFilter] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reviewNotes, setReviewNotes] = useState({});

  const loadConfirmations = useCallback(async () => {
    if (!auth?.token) return;

    try {
      setLoading(true);
      setError("");

      const params = {};
      if (statusFilter) params.status = statusFilter;

      const res = await confirmationService.getAll(auth.token, params);
      const items = Array.isArray(res?.data) ? res.data : [];
      setConfirmations(items);
    } catch (err) {
      setError(err?.response?.data?.message || "Failed to load confirmations");
      setConfirmations([]);
    } finally {
      setLoading(false);
    }
  }, [auth?.token, statusFilter]);

  useEffect(() => {
    loadConfirmations();
  }, [loadConfirmations]);

  const handleReview = async (id, action) => {
    try {
      await confirmationService.review(
        id,
        {
          action,
          note: reviewNotes[id] || "",
        },
        auth.token
      );

      await loadConfirmations();
    } catch (err) {
      alert(err?.response?.data?.message || "Failed to update confirmation");
    }
  };

  return (
    <div className="page">
      <div className="users-actions">
        <h2>Confirmation</h2>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          style={{ padding: "8px", borderRadius: "8px" }}
        >
          <option value="">All Status</option>
          <option value="PENDING">Pending</option>
          <option value="CONFIRMED">Confirmed</option>
          <option value="REJECTED">Rejected</option>
        </select>
      </div>

      <p>Review field confirmation requests from this module.</p>

      {error && <p className="error-text">{error}</p>}

      {loading ? (
        <p>Loading confirmations...</p>
      ) : confirmations.length === 0 ? (
        <p>No confirmations found.</p>
      ) : (
        <table className="users-table">
          <thead>
            <tr>
              <th>Case Code</th>
              <th>Vehicle</th>
              <th>Customer</th>
              <th>Status</th>
              <th>Final Action</th>
              <th>Request Note</th>
              <th>Requested By</th>
              <th>Photos</th>
              <th>Action</th>
            </tr>
          </thead>

          <tbody>
            {confirmations.map((item) => (
              <tr key={item._id}>
                <td>{item.caseCode || "-"}</td>
                <td>{item.vehicleNumber || "-"}</td>
                <td>{item.customerName || "-"}</td>
                <td>{item.status || "-"}</td>
                <td>{item.finalAction || "-"}</td>
                <td>{item.requestNote || "-"}</td>
                <td>{item.requestedByName || "-"}</td>

                <td>
                  {item.photos?.length ? (
                    <div style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
                      {item.photos.map((photo, index) => (
                        <img
                          key={`${photo}-${index}`}
                          src={`${imageBaseUrl}/${photo}`}
                          alt={`vehicle-${index + 1}`}
                          width={50}
                          height={50}
                          style={{
                            objectFit: "cover",
                            borderRadius: "6px",
                            border: "1px solid #ddd",
                          }}
                        />
                      ))}
                    </div>
                  ) : (
                    <span>-</span>
                  )}
                </td>

                <td>
                  {isRepoAdmin && item.status === "PENDING" ? (
                    <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                      <textarea
                        rows={2}
                        placeholder="Optional note"
                        value={reviewNotes[item._id] || ""}
                        onChange={(e) =>
                          setReviewNotes((prev) => ({
                            ...prev,
                            [item._id]: e.target.value,
                          }))
                        }
                        style={{
                          width: "180px",
                          padding: "6px",
                          borderRadius: "6px",
                          border: "1px solid #ccc",
                          resize: "vertical",
                        }}
                      />

                      <button onClick={() => handleReview(item._id, "IN_YARD")}>
                        In Yard
                      </button>

                      <button onClick={() => handleReview(item._id, "RELEASE")}>
                        Release
                      </button>

                      <button
                        onClick={() => handleReview(item._id, "REJECT")}
                        style={{ background: "#dc2626", color: "#fff" }}
                      >
                        Reject
                      </button>
                    </div>
                  ) : (
                    <span>-</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}