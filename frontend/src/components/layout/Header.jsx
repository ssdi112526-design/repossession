import { useNavigate } from "react-router-dom";
import useAuth from "../../hooks/useAuth";
import "../../styles/header.css";

export default function Header() {
  const { auth, logout } = useAuth();
  const navigate = useNavigate();

  const name = auth?.user?.name || "User";
  const role = auth?.user?.role || "UNKNOWN";
  const initial = name?.charAt(0)?.toUpperCase() || "U";

  const handleLogout = () => {
    logout();
    navigate("/", { replace: true });
  };

  return (
    <header className="app-header">
      <div className="header-left">
        <div className="brand">
          {role === "SSDI_SUPER_ADMIN" ? "SSDI Admin Panel" : "Repo Company Panel"}
        </div>
      </div>

      <div className="header-right">
        <div className="header-user">
          <span>{name}</span>
          <small>{role}</small>
        </div>

        <div className="avatar">{initial}</div>

        <button className="header-btn" onClick={handleLogout}>
          Logout
        </button>
      </div>
    </header>
  );
}