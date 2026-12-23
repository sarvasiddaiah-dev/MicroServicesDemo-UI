import { Link } from "react-router-dom";
import useAuth from "../context/useAuth";

export default function Dashboard() {
  const { user } = useAuth();

  return (
    <div className="dash-card">
      <h2>
        Welcome,{" "}
        {user?.fullName || user?.userName || user?.mobileNumber || "User"}
      </h2>
      <p>
        You are logged in as <strong>{user?.role || "Member"}</strong>.
      </p>
      <div style={{ display: "flex", gap: "16px", marginTop: "12px" }}>
        <Link to="/profile-update">Update Profile</Link>
        <Link to="/change-password">Change your password</Link>
      </div>
    </div>
  );
}
