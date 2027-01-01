import { Link, useNavigate } from "react-router-dom";
import useAuth from "../context/useAuth";

export default function Dashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate("/department-login"); // Mee login route path ikkada ivvandi
  };

  return (
    <div className="dash-card">
      <h2>
        Welcome,{" "}
        {user?.fullName || user?.userName || user?.mobileNumber || "User"}
      </h2>
      <p>
        You are logged in as{" "}
        <strong>{user?.roleId || user?.role || "Member"}</strong>.
      </p>
      <div style={{ display: "flex", gap: "16px", marginTop: "12px", alignItems: "center" }}>
        <Link to="/profile-update">Update Profile</Link>
        <Link to="/change-password">Change your password</Link>
        <button
          type="button"
          onClick={handleLogout}
          style={{
            padding: "6px 14px",
            cursor: "pointer",
            backgroundColor: "#6C1340",
            color: "#fff",
            border: "none",
            borderRadius: "4px",
          }}
        >
          Logout
        </button>
      </div>
    </div>
  );
}