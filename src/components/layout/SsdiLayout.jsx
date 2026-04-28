import { Outlet } from "react-router-dom";
import SsdiSidebar from "./SsdiSidebar";
import Header from "./Header";
import "../../styles/layout.css";

export default function SsdiLayout() {
  return (
    <div className="layout-root">
      <SsdiSidebar />
      <div className="layout-main">
        <Header />
        <div className="layout-content">
          <Outlet />
        </div>
      </div>
    </div>
  );
}