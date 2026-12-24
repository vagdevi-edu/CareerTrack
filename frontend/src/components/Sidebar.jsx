
import {
  LayoutDashboard,
  BriefcaseBusiness,
  CalendarDays,
  Settings,
  X,
  GraduationCap,
  LogOut,
  Building2,
  Users,
} from "lucide-react";

import { NavLink, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function Sidebar({ isOpen, onClose }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const isAdmin = user?.role === "admin";

  const adminLinks = [
    {
      name: "Admin Dashboard",
      path: "/admin/drives",
      icon: LayoutDashboard,
    },
    {
      name: "Placement Drives",
      path: "/admin/drives",
      icon: Building2,
    },
    {
      name: "Applicants",
      path: "/admin/applicants",
      icon: Users,
    },
    {
      name: "Interviews",
      path: "/admin/interviews",
      icon: CalendarDays,
    },
  ];

  const studentLinks = [
    {
      name: "Dashboard",
      path: "/",
      icon: LayoutDashboard,
    },
    {
      name: "Placement Drives",
      path: "/drives",
      icon: BriefcaseBusiness,
    },
    {
      name: "Applications",
      path: "/overview",
      icon: Building2,
    },
    {
      name: "Interviews",
      path: "/interviews",
      icon: CalendarDays,
    },
  ];

  const navigationLinks = isAdmin ? adminLinks : studentLinks;

  const handleLogout = () => {
    logout();
    navigate("/login");
    onClose?.();
  };

  const handleNavigation = () => {
    onClose?.();
  };

  return (
    <>
      {isOpen && (
        <div
          className="sidebar-overlay"
          onClick={onClose}
        />
      )}

      <aside className={`sidebar ${isOpen ? "open" : ""}`}>
        <div className="sidebar-header">
          <div className="brand">
            <GraduationCap size={28} />
            <span>CareerTrack</span>
          </div>

          <button
            className="sidebar-close"
            onClick={onClose}
            aria-label="Close sidebar"
          >
            <X size={22} />
          </button>
        </div>

        <div className="sidebar-content">
          <div className="sidebar-user">
            <div className="user-avatar">
              {user?.fullName?.charAt(0)?.toUpperCase() || "U"}
            </div>

            <div className="user-info">
              <h4>{isAdmin ? "CareerTrack Admin" : user?.fullName || "Student"}</h4>
              <p>{isAdmin ? "Placement Admin" : "Student"}</p>
            </div>
          </div>

          <div className="sidebar-section">
            <p className="sidebar-section-title">WORKSPACE</p>

            <nav className="sidebar-nav">
              {navigationLinks.map((item, index) => {
                const Icon = item.icon;

                const isActive =
                  location.pathname === item.path &&
                  !(isAdmin && item.name === "Placement Drives");

                return (
                  <NavLink
                    key={`${item.name}-${index}`}
                    to={item.path}
                    onClick={handleNavigation}
                    className={() =>
                      `sidebar-link ${isActive ? "active" : ""}`
                    }
                  >
                    <Icon size={19} />
                    <span>{item.name}</span>
                  </NavLink>
                );
              })}
            </nav>
          </div>

          <div className="sidebar-message">
            <h4>Your career journey starts here.</h4>
            <p>Track. Prepare. Succeed.</p>
          </div>
        </div>

        <div className="sidebar-footer">
          <button
            className="sidebar-logout"
            onClick={handleLogout}
          >
            <LogOut size={18} />
            <span>Logout</span>
          </button>
        </div>
      </aside>
    </>
  );
}

export default Sidebar;
