import { useCallback, useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { FiCopy, FiHome, FiLayers, FiUsers, FiCheck } from "react-icons/fi";
import useAuth from "../../hooks/useAuth";
import { isRepoUser } from "../../utils/permissions";
import { formatRepoRole } from "../../constants/repoRoles";
import repoAdminService from "../../services/repoAdmin.service";
import { getStoredAuth, setStoredAuth } from "../../utils/storage";
import "../../styles/repo-panel-header.css";

const QUICK_LINKS = [
  { to: "/home", label: "Home", icon: FiHome, roles: "all" },
  { to: "/plans", label: "Plans", icon: FiLayers, roles: ["REPO_ADMIN"] },
  { to: "/users", label: "Users", icon: FiUsers, roles: ["REPO_ADMIN"] },
];

export default function RepoPanelHeader() {
  const { auth, setAuth, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [company, setCompany] = useState(auth?.user?.company || null);
  const [copied, setCopied] = useState(false);

  const name = auth?.user?.name || "User";
  const role = auth?.user?.role || "";
  const initial = name?.charAt(0)?.toUpperCase() || "U";
  const loadCompany = useCallback(async () => {
    if (!auth?.token || !auth?.user?.companyId) return;

    try {
      const res = await repoAdminService.getMyCompany(auth.token);
      const data = res?.data || res;
      if (!data?.companyName) return;

      const snapshot = {
        companyName: data.companyName,
        companyCode: data.companyCode,
      };

      setCompany(snapshot);

      const saved = getStoredAuth();
      if (saved?.user) {
        const next = { ...saved, user: { ...saved.user, company: snapshot } };
        setStoredAuth(next);
        setAuth((prev) => ({
          ...prev,
          user: { ...prev.user, company: snapshot },
        }));
      }
    } catch {
      setCompany(null);
    }
  }, [auth?.token, auth?.user?.companyId, setAuth]);

  useEffect(() => {
    if (auth?.user?.company?.companyName) {
      setCompany(auth.user.company);
      return;
    }
    loadCompany();
  }, [auth?.user?.company, loadCompany]);

  const handleCopyCode = async () => {
    const code = company?.companyCode;
    if (!code) return;

    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      alert(`Company code: ${code}`);
    }
  };

  const handleLogout = () => {
    logout();
    navigate("/", { replace: true });
  };

  if (!isRepoUser(role) || !company?.companyName) {
    return null;
  }

  const visibleLinks = QUICK_LINKS.filter(
    (link) =>
      link.roles === "all" ||
      (Array.isArray(link.roles) && link.roles.includes(role))
  );

  const isFindVehicles = location.pathname === "/find-vehicles";

  return (
    <div
      className={`repo-panel-chrome${isFindVehicles ? " repo-panel-chrome--find-vehicles" : ""}`}
    >
      <section className="repo-company-strip" aria-label="Company information">
        <button
          type="button"
          className="repo-code-card"
          onClick={handleCopyCode}
          title="Click to copy company code"
        >
          <span className="repo-strip-label">Code</span>
          <strong className="repo-strip-code">{company.companyCode || "—"}</strong>
          <span className="repo-code-copy-hint">
            {copied ? (
              <>
                <FiCheck aria-hidden /> Copied
              </>
            ) : (
              <>
                <FiCopy aria-hidden /> Copy
              </>
            )}
          </span>
        </button>

        <div className="repo-company-card">
          <span className="repo-strip-label">Company</span>
          <strong className="repo-strip-name" title={company.companyName}>
            {company.companyName}
          </strong>
        </div>
      </section>

      <header className="repo-admin-bar">
        <div className="repo-admin-bar-left">
          <div className="repo-panel-titles">
            <h1 className="repo-panel-title">
              Hi, <span className="repo-panel-title-name">{name}</span>
            </h1>
            <span className="repo-panel-title-sep" aria-hidden>
              |
            </span>
            <span className="repo-panel-subtitle">Admin Panel</span>
          </div>

          <nav className="repo-quick-nav" aria-label="Quick navigation">
            {visibleLinks.map((link) => {
              const Icon = link.icon;
              const active =
                location.pathname === link.to ||
                location.pathname.startsWith(`${link.to}/`);

              return (
                <Link
                  key={link.to}
                  to={link.to}
                  className={`repo-quick-link${active ? " active" : ""}`}
                >
                  <Icon aria-hidden />
                  {link.label}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="repo-admin-bar-right">
          <div className="repo-user-chip">
            <div className="repo-user-avatar">{initial}</div>
            <div className="repo-user-meta">
              <span className="repo-user-name">{name}</span>
              <span className={`repo-role-badge repo-role-badge--${role.toLowerCase()}`}>
                {formatRepoRole(role)}
              </span>
            </div>
          </div>

          <button
            type="button"
            className="repo-logout-btn"
            onClick={handleLogout}
          >
            Logout
          </button>
        </div>
      </header>
    </div>
  );
}
