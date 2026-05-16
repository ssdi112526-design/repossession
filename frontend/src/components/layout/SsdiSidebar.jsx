import { NavLink } from "react-router-dom";
import {
  FiGrid,
  FiBriefcase,
  FiLayers,
  FiCreditCard,
  FiUserX,
  FiMessageCircle,
} from "react-icons/fi";
import "../../styles/sidebar.css";

export default function SsdiSidebar() {
  const menu = [
    { to: "/ssdi/dashboard", label: "Dashboard", icon: <FiGrid /> },
    { to: "/ssdi/companies", label: "Companies", icon: <FiBriefcase /> },
    { to: "/ssdi/plans", label: "Plans", icon: <FiLayers /> },
    { to: "/ssdi/subscriptions", label: "Subscriptions", icon: <FiLayers /> },
    { to: "/ssdi/payments", label: "Payments", icon: <FiCreditCard /> },
    { to: "/ssdi/blacklist", label: "Blacklist", icon: <FiUserX /> },
    { to: "/ssdi/feedbacks", label: "Feedbacks", icon: <FiMessageCircle /> },
  ];

  return (
    <aside className="sidebar">
      <div className="sidebar-brand">SSDI Admin</div>

      <nav className="sidebar-nav">
        {menu.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === "/ssdi/companies"}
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