import "../../../styles/reports.css";

export default function Reports() {
  const handleClick = (type) => {
    alert(`${type} report frontend ready. Backend/report export later connect hoga.`);
  };

  return (
    <div className="reports-page">
      <h1>Reports</h1>

      <div className="report-section">
        <h3>Users & Subscriptions</h3>
        <div className="report-cards">
          <div className="report-card" onClick={() => handleClick("Users")}>
            👤 Users
          </div>
          <div className="report-card" onClick={() => handleClick("Subscriptions")}>
            💳 Subscriptions
          </div>
        </div>
      </div>

      <div className="report-section">
        <h3>Vehicle Records</h3>
        <div className="report-cards">
          <div className="report-card" onClick={() => handleClick("All Records")}>
            🚗 All Records
          </div>
          <div className="report-card" onClick={() => handleClick("Vehicle Export")}>
            📥 Vehicle Export
          </div>
        </div>
      </div>
    </div>
  );
}