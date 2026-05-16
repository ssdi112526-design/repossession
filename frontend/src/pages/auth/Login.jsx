import { useNavigate } from "react-router-dom";
import "../../styles/auth.css";

const portals = [
  {
    title: "SSDI Admin",
    description:
      "Manage platform operations, companies, plans, subscriptions, and overall system control.",
    buttonText: "Login as SSDI Admin",
    buttonClass: "secondary",
    route: "/ssdi/login",
    badge: "Platform Owner",
  },
  {
    title: "Repo Admin",
    description:
      "Access company-level operations, staff management, assignments, and day-to-day repo workflows.",
    buttonText: "Login as Repo Admin",
    buttonClass: "",
    route: "/repo-admin/login",
    badge: "Company Access",
  },
  {
    title: "Repo Agent",
    description:
      "Open the field portal for assigned cases, updates, task handling, and operational activity.",
    buttonText: "Login as Repo Agent",
    buttonClass: "outline",
    route: "/repo-agent/login",
    badge: "Field Access",
  },
];

export default function Login() {
  const navigate = useNavigate();

  return (
    <div className="auth-container login-portal-container">
      <div className="login-portal-shape login-portal-shape-one"></div>
      <div className="login-portal-shape login-portal-shape-two"></div>

      <div className="login-portal-layout">
        <div className="login-portal-content">
          <div className="login-portal-eyebrow">SSDI Repo CRM</div>

          <h1 className="login-portal-title">
            Secure access for every role in your repo ecosystem
          </h1>

          <p className="login-portal-subtitle">
            Choose your portal to continue. Designed for platform admins, repo
            companies, and field agents with a cleaner SaaS-style experience.
          </p>

          <div className="login-portal-highlights">
            <div className="login-portal-highlight">
              <span className="login-portal-dot"></span>
              Multi-tenant platform structure
            </div>

            <div className="login-portal-highlight">
              <span className="login-portal-dot"></span>
              Secure role-based access
            </div>

            <div className="login-portal-highlight">
              <span className="login-portal-dot"></span>
              Fast login selection
            </div>
          </div>
        </div>

        <div className="login-portal-panel">
          <div className="login-portal-panel-header">
            <h2>Choose Login Portal</h2>
            <p>Select the account type you want to access.</p>
          </div>

          <div className="login-portal-card-list">
            {portals.map((portal) => (
              <div key={portal.title} className="login-portal-card">
                <div className="login-portal-card-top">
                  <span className="login-portal-badge">{portal.badge}</span>
                  <h3>{portal.title}</h3>
                  <p>{portal.description}</p>
                </div>

                <button
                  type="button"
                  className={`auth-button ${portal.buttonClass}`.trim()}
                  onClick={() => navigate(portal.route)}
                >
                  {portal.buttonText}
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}