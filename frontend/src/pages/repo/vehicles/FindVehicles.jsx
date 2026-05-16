import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { FaWhatsapp, FaEnvelope, FaSms, FaEye } from "react-icons/fa";
import useAuth from "../../../hooks/useAuth";
import { repoCaseService } from "../../../services/repoCase.service";
import "../../../styles/vehicles.css";

const getItems = (response) => {
  if (Array.isArray(response?.data?.items)) return response.data.items;
  if (Array.isArray(response?.items)) return response.items;
  if (Array.isArray(response?.data)) return response.data;
  return [];
};

const safeValue = (value) => {
  if (value === null || value === undefined || value === "") return "-";
  return value;
};

const getFullAddress = (item) => {
  const parts = [
    item.addressLine1,
    item.addressLine2,
    item.city,
    item.state,
    item.pincode,
  ].filter(Boolean);

  return parts.length ? parts.join(", ") : "-";
};

const getShareMessage = (item) => {
  return `Vehicle Confirmation Request

Customer Name: ${safeValue(item.customerName)}
Mobile Number: ${safeValue(item.mobileNumber)}
Alternate Mobile Number: ${safeValue(item.alternateMobileNumber)}
Loan Number: ${safeValue(item.loanAccountNumber)}
Vehicle Number: ${safeValue(item.vehicleNumber)}
Engine Number: ${safeValue(item.engineNumber)}
Chassis Number: ${safeValue(item.chassisNumber)}
Reference Number: ${safeValue(item.referenceNumber)}
Case Code: ${safeValue(item.caseCode)}
Vehicle Brand: ${safeValue(item.vehicleBrand)}
Vehicle Model: ${safeValue(item.vehicleModel)}
Full Address: ${getFullAddress(item)}
City: ${safeValue(item.city)}
State: ${safeValue(item.state)}
Pincode: ${safeValue(item.pincode)}
Confirmation Status: ${safeValue(item.confirmationStatus || "PENDING")}
`;
};

export default function FindVehicles() {
  const { auth } = useAuth();
  const navigate = useNavigate();

  const [searchType, setSearchType] = useState("vehicleNumber");
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [hasSearched, setHasSearched] = useState(false);

  const placeholder = useMemo(() => {
    if (searchType === "vehicleNumber") return "Enter vehicle number";
    if (searchType === "loanAccountNumber") return "Enter loan account number";
    return "Enter customer / mobile / loan / vehicle";
  }, [searchType]);

  const handleSearch = async () => {
    const trimmedQuery = query.trim();

    if (!trimmedQuery) {
      setError("Please enter a value");
      setResults([]);
      setHasSearched(false);
      return;
    }

    if (!auth?.token) {
      setError("Authentication required");
      setResults([]);
      setHasSearched(false);
      return;
    }

    try {
      setLoading(true);
      setError("");
      setHasSearched(true);

      const res = await repoCaseService.getCases(auth.token, {
        search: trimmedQuery,
        type: searchType,
        page: 1,
        limit: 100,
      });

      setResults(getItems(res));
    } catch (err) {
      setError(err?.response?.data?.message || "Failed to search vehicles");
      setResults([]);
    } finally {
      setLoading(false);
    }
  };

  const handleShare = (type, item) => {
    const message = getShareMessage(item);

    if (type === "whatsapp") {
      window.open(`https://wa.me/?text=${encodeURIComponent(message)}`, "_blank");
      return;
    }

    if (type === "email") {
      window.location.href = `mailto:?subject=${encodeURIComponent(
        `Vehicle Confirmation - ${safeValue(item.vehicleNumber)}`
      )}&body=${encodeURIComponent(message)}`;
      return;
    }

    if (type === "sms") {
      window.location.href = `sms:?body=${encodeURIComponent(message)}`;
    }
  };

  const handleView = (id) => {
    navigate(`/details-view?id=${id}`);
  };

  return (
    <div className="find-vehicles-page">
      <div className="fv-header">
        <h1>Find Vehicles</h1>
        <p>Search and share vehicle records for confirmation.</p>
      </div>

      <div className="fv-search-card">
        <div className="fv-search-options">
          <label>
            <input
              type="radio"
              checked={searchType === "vehicleNumber"}
              onChange={() => setSearchType("vehicleNumber")}
            />
            Vehicle Number
          </label>

          <label>
            <input
              type="radio"
              checked={searchType === "loanAccountNumber"}
              onChange={() => setSearchType("loanAccountNumber")}
            />
            Loan Account
          </label>

          <label>
            <input
              type="radio"
              checked={searchType === "general"}
              onChange={() => setSearchType("general")}
            />
            General Search
          </label>
        </div>

        <div className="fv-search-box">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={placeholder}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                handleSearch();
              }
            }}
          />
          <button type="button" onClick={handleSearch} disabled={loading}>
            {loading ? "Searching..." : "Search"}
          </button>
        </div>

        {error && <p className="fv-error">{error}</p>}
      </div>

      <div className="fv-results-section">
        <div className="fv-results-head">
          <h2>Search Results</h2>
          {hasSearched && results.length > 0 && (
            <span className="fv-results-count">{results.length} record(s)</span>
          )}
        </div>

        {!hasSearched ? (
          <div className="fv-empty-box">Search a vehicle to view results.</div>
        ) : loading ? (
          <div className="fv-empty-box">Loading results...</div>
        ) : results.length === 0 ? (
          <div className="fv-empty-box">No vehicles found.</div>
        ) : (
          <div className="fv-card-list">
            {results.map((item) => (
              <div className="fv-mobile-card" key={item._id || item.id}>
                <div className="fv-mobile-card-top">
                  <div className="fv-mobile-name">{safeValue(item.customerName)}</div>
                  <div className="fv-mobile-status">
                    {safeValue(item.confirmationStatus || "PENDING")}
                  </div>
                </div>

                <div className="fv-mobile-vehicle">
                  {safeValue(item.vehicleNumber)}
                </div>

                <div className="fv-mobile-primary">
                  <div className="fv-row">
                    <span className="fv-row-label">Mobile</span>
                    <span className="fv-row-value">{safeValue(item.mobileNumber)}</span>
                  </div>

                  <div className="fv-row">
                    <span className="fv-row-label">Loan No</span>
                    <span className="fv-row-value">{safeValue(item.loanAccountNumber)}</span>
                  </div>

                  <div className="fv-row">
                    <span className="fv-row-label">Engine No</span>
                    <span className="fv-row-value">{safeValue(item.engineNumber)}</span>
                  </div>

                  <div className="fv-row">
                    <span className="fv-row-label">Chassis No</span>
                    <span className="fv-row-value">{safeValue(item.chassisNumber)}</span>
                  </div>
                </div>

                <div className="fv-mobile-divider" />

                <div className="fv-mobile-secondary">
                  <div className="fv-mini-grid">
                    <div className="fv-mini-box">
                      <div className="fv-mini-label">Alt Mobile</div>
                      <div className="fv-mini-value">{safeValue(item.alternateMobileNumber)}</div>
                    </div>

                    <div className="fv-mini-box">
                      <div className="fv-mini-label">Reference No</div>
                      <div className="fv-mini-value">{safeValue(item.referenceNumber)}</div>
                    </div>

                    <div className="fv-mini-box">
                      <div className="fv-mini-label">Case Code</div>
                      <div className="fv-mini-value">{safeValue(item.caseCode)}</div>
                    </div>

                    <div className="fv-mini-box">
                      <div className="fv-mini-label">Brand</div>
                      <div className="fv-mini-value">{safeValue(item.vehicleBrand)}</div>
                    </div>

                    <div className="fv-mini-box">
                      <div className="fv-mini-label">Model</div>
                      <div className="fv-mini-value">{safeValue(item.vehicleModel)}</div>
                    </div>

                    <div className="fv-mini-box">
                      <div className="fv-mini-label">Pincode</div>
                      <div className="fv-mini-value">{safeValue(item.pincode)}</div>
                    </div>
                  </div>

                  <div className="fv-address-box">
                    <div className="fv-mini-label">Address</div>
                    <div className="fv-mini-value">{getFullAddress(item)}</div>
                  </div>
                </div>

                <div className="fv-mobile-actions">
                  <button
                    type="button"
                    className="fv-btn fv-btn-whatsapp"
                    onClick={() => handleShare("whatsapp", item)}
                  >
                    <FaWhatsapp />
                    <span>WhatsApp</span>
                  </button>

                  <button
                    type="button"
                    className="fv-btn fv-btn-email"
                    onClick={() => handleShare("email", item)}
                  >
                    <FaEnvelope />
                    <span>Email</span>
                  </button>

                  <button
                    type="button"
                    className="fv-btn fv-btn-sms"
                    onClick={() => handleShare("sms", item)}
                  >
                    <FaSms />
                    <span>SMS</span>
                  </button>

                  <button
                    type="button"
                    className="fv-btn fv-btn-view"
                    onClick={() => handleView(item._id || item.id)}
                  >
                    <FaEye />
                    <span>View</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}