import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import useAuth from "../context/useAuth"; // Mee AuthContext exact folder path check chesukondi
import "../css/DepartmentLogin.css";

function DepartmentLogin() {
  const [userName, setUserName] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [loading, setLoading] = useState(false);
  
  const { departmentLogin } = useAuth();
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setErrorMsg("");

    const trimmedUserId = userName.trim();
    if (!trimmedUserId || !password) {
      setErrorMsg("Please enter Username and Password");
      return;
    }

    setLoading(true);
    try {
      const data = await departmentLogin(trimmedUserId, password);

      if (data?.success === false) {
        setErrorMsg(
          data.message || data.Message || "Invalid Username or Password",
        );
        return;
      }

      // HttpOnly cookie login lo token JSON lo raadu, so direct ga data teesukovali
      const authPayload = data?.data || data;
      const role = (authPayload?.roleId || authPayload?.RoleId || "")
        .trim()
        .toUpperCase();

      if (["JC", "DSLO", "DR"].includes(role)) {
        navigate("/raiser/dashboard");
      } else if (["WEBLAND", "BHUNAKSHA"].includes(role)) {
        navigate("/segregator/dashboard");
      } else if (["PDCMRO", "DIG"].includes(role)) {
        navigate("/resolver/dashboard");
      } else {
        setErrorMsg(
          `Unauthorized role (${authPayload?.roleId || authPayload?.RoleId || "Unknown"}) for this portal.`,
        );
      }
    } catch (err) {
      setErrorMsg(
        err.response?.data?.message ||
          err.response?.data?.Message ||
          "Invalid Username or Password",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="department-login-container">
      <div className="department-login-card">
        <div className="department-login-header">Department Login</div>

        <form className="department-login-body" onSubmit={handleLogin}>
          {errorMsg && (
            <div className="department-error-banner">{errorMsg}</div>
          )}

          <label>
            Username <span>*</span>
          </label>
          <input
            type="text"
            placeholder="Enter Username (e.g. kurn_jc13)"
            value={userName}
            onChange={(e) => setUserName(e.target.value)}
            disabled={loading}
          />

          <label>
            Password <span>*</span>
          </label>
          <div className="department-password-wrapper">
            <input
              type={showPassword ? "text" : "password"}
              placeholder="Enter Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              disabled={loading}
            />
            <span
              className="department-show-password"
              onClick={() => setShowPassword(!showPassword)}
            >
              {showPassword ? "Hide" : "Show"}
            </span>
          </div>

          <button
            type="submit"
            className="department-login-button"
            disabled={loading}
          >
            {loading ? "Logging in..." : "Login"}
          </button>
        </form>
      </div>
    </div>
  );
}

export default DepartmentLogin;
