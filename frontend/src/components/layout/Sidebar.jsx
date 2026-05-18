import { NavLink } from "react-router-dom";
import {
  FiHome,
  FiSearch,
  FiFileText,
  FiUser,
  FiUpload,
  FiLock,
  FiEye,
  FiUserX,
  FiCheckSquare,
  FiMessageCircle,
  FiDollarSign,
  FiSettings,
  FiLayers,
  FiX,
} from "react-icons/fi";
import useAuth from "../../hooks/useAuth";
import { useMobileNav } from "../../contexts/MobileNavContext";
import "../../styles/sidebar.css";

const ROLE_MENU_ACCESS = {
  REPO_ADMIN: [
    "/home",
    "/plans",
    "/find-vehicles",
    "/reports",
    "/users",
    "/upload-records",
    "/otps",
    "/details-view",
    "/blacklist",
    "/confirmation",
    "/feedback",
    "/finances",
    "/clean-file",
  ],
  REPO_STAFF: [
    "/home",
    "/find-vehicles",
    "/details-view",
    "/confirmation",
    "/feedback",
  ],
  REPO_VIEWER: [
    "/home",
    "/find-vehicles",
    "/reports",
    "/details-view",
    "/confirmation",
  ],
};

export default function Sidebar() {
  const { auth } = useAuth();
  const { closeNav } = useMobileNav();

  const menu = [
    { to: "/home", label: "Home", icon: <FiHome /> },
    { to: "/plans", label: "Plans", icon: <FiLayers /> },
    { to: "/find-vehicles", label: "Find Vehicles", icon: <FiSearch /> },
    { to: "/reports", label: "Reports", icon: <FiFileText /> },
    { to: "/users", label: "Users", icon: <FiUser /> },
    { to: "/upload-records", label: "Upload Records", icon: <FiUpload /> },
    { to: "/otps", label: "OTPs", icon: <FiLock /> },
    { to: "/details-view", label: "Details View", icon: <FiEye /> },
    { to: "/blacklist", label: "Blacklist", icon: <FiUserX /> },
    { to: "/confirmation", label: "Confirmation", icon: <FiCheckSquare /> },
    { to: "/feedback", label: "Feedback", icon: <FiMessageCircle /> },
    { to: "/finances", label: "Finances", icon: <FiDollarSign /> },
    { to: "/clean-file", label: "Clean File", icon: <FiSettings /> },
  ];

  const allowed = ROLE_MENU_ACCESS[auth?.user?.role] || [];
  const filteredMenu = menu.filter((item) => allowed.includes(item.to));

  return (
    <aside className="sidebar">
      <div className="sidebar-head">
        <div className="sidebar-brand">Repo CRM</div>
        <button
          type="button"
          className="sidebar-close"
          onClick={closeNav}
          aria-label="Close menu"
        >
          <FiX aria-hidden />
        </button>
      </div>

      <nav className="sidebar-nav">
        {filteredMenu.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            onClick={closeNav}
            className={({ isActive }) =>
              `sidebar-item ${isActive ? "active" : ""}`
            }
          >
            <span className="item-icon">{item.icon}</span>
            <span className="item-label">{item.label}</span>
          </NavLink>
        ))}
      </nav>
    </aside>
  );
}