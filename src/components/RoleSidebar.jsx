import { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import useAuth from "../context/useAuth";
import "../css/tmsPortal.css";

const ROLE_GROUPS = {
  RAISER: {
    roles: ["JC", "DSLO", "DR"],
    menus: [
      {
        path: "/raiser/dashboard",
        label: "My Dashboard",
        icon: "fa-layer-group",
      },
      {
        path: "/raiser/raise-ticket",
        label: "Raise Ticket",
        icon: "fa-ticket",
      },
      {
        path: "/raiser/tickets-history",
        label: "Tickets History",
        icon: "fa-clock-rotate-left",
      },
    ],
  },
  SEGREGATOR: {
    roles: ["WEBLAND", "WEBLAND_HOD", "HOD_WL", "BHUNAKSHA", "BHUNAKSHA_HOD"],
    menus: [
      {
        path: "/segregator/dashboard",
        label: "My Dashboard",
        icon: "fa-layer-group",
      },
      {
        path: "/segregator/ticket-segregation",
        label: "Ticket Segregation",
        icon: "fa-clone",
      },
      {
        path: "/segregator/pending-tickets",
        label: "Pending Tickets",
        icon: "fa-ticket",
      },
      {
        path: "/segregator/resolved-tickets",
        label: "Resolved Tickets",
        icon: "fa-circle-check",
      },
    ],
  },
  NON_TECH_RESOLVER: {
    roles: ["PDCMRO", "DIG"],
    menus: [
      {
        path: "/resolver/dashboard",
        label: "My Dashboard",
        icon: "fa-layer-group",
      },
      {
        path: "/resolver/pending-tickets",
        label: "Pending Tickets",
        icon: "fa-hand-holding-hand",
      },
      {
        path: "/resolver/resolved-tickets",
        label: "Resolved Tickets",
        icon: "fa-circle-check",
      },
    ],
  },
};

const RoleSidebar = () => {
  const [isOpen, setIsOpen] = useState(true);
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const storedUser = user || JSON.parse(localStorage.getItem("user") || "null");
  const normalizedRole = (storedUser?.roleId || storedUser?.RoleId || "")
    .trim()
    .toUpperCase();
  const roleConfig = Object.values(ROLE_GROUPS).find((g) =>
    g.roles.includes(normalizedRole),
  );

  const handleLogout = () => {
    if (logout) logout();
    localStorage.clear();
    navigate("/");
  };

  if (!storedUser || !roleConfig) return null;

  return (
    <aside className="tms-sidebar">
      <div className="tms-sidebar-top">
        <div className="tms-user-card">
          <small>Logged in as</small>
          <strong>
            {storedUser.userId} ({storedUser.roleId})
          </strong>
        </div>

        <button
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          className="tms-menu-parent-btn"
        >
          <span className="tms-menu-parent-left">
            <i className="fa-solid fa-ticket tms-menu-parent-icon"></i>
            <span>Ticket Management</span>
          </span>
          <i
            className={`fa-solid ${isOpen ? "fa-chevron-down" : "fa-chevron-right"} tms-chevron-icon`}
          ></i>
        </button>

        {isOpen && (
          <nav className="tms-submenu-list">
            {roleConfig.menus.map((item) => (
              <NavLink
                key={item.path}
                to={item.path}
                className={({ isActive }) =>
                  `tms-submenu-link ${isActive ? "active" : ""}`
                }
              >
                <i className={`fa-solid ${item.icon}`}></i>
                <span>{item.label}</span>
              </NavLink>
            ))}
          </nav>
        )}
      </div>

      <button type="button" onClick={handleLogout} className="tms-logout-btn">
        <i className="fa-solid fa-right-from-bracket"></i>
        <span>Logout</span>
      </button>
    </aside>
  );
};

export default RoleSidebar;
