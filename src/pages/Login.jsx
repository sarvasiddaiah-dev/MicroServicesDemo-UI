import { useState, useEffect, useRef } from "react";
import useAuth from "../context/useAuth";
import { useNavigate } from "react-router-dom";
import "../css/LoginForm.css";
import FormField from "../components/FormField";
import PasswordInput from "../components/PasswordInput";

function Login({ goToRegister, goToForgotPassword, onLoginSuccess }) {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    mobileNumber: "",
    password: "",
  });

  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);
  const [loading, setLoading] = useState(false);

  const mobileInputRef = useRef(null);

  useEffect(() => {
    mobileInputRef.current?.focus();
  }, []);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage("");
    setIsError(false);

    try {
      const result = await login(formData.mobileNumber, formData.password);
      if (result.success === false) {
        setIsError(true);
        setMessage(result.message || "Invalid credentials!");
      } else {
        setIsError(false);
        setMessage("Login successful!");
        navigate("/dashboard", { replace: true }); // <-- Redirect to Dashboard
      }
    } catch (error) {
      console.error("Login Error:", error.response || error);
      setIsError(true);
      const backendError =
        error.response?.data?.message ||
        error.response?.data?.title ||
        (typeof error.response?.data === "string" ? error.response.data : null);

      setMessage(
        backendError || "Login Failed! Check Mobile Number or Password.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="lf-card">
      <div className="lf-header">User Login</div>
      <form className="lf-body" onSubmit={handleSubmit} noValidate>
        <div className="lf-stack">
          <FormField prefix="lf" label="Mobile Number" required>
            <input
              ref={mobileInputRef}
              className="lf-input"
              name="mobileNumber"
              inputMode="numeric"
              maxLength={10}
              value={formData.mobileNumber}
              onChange={handleChange}
            />
          </FormField>

          <FormField prefix="lf" label="Password" required>
            <PasswordInput
              prefix="lf"
              name="password"
              value={formData.password}
              onChange={handleChange}
            />
          </FormField>
        </div>

        <div className="lf-actions">
          <button type="submit" className="lf-btn" disabled={loading}>
            {loading ? "Logging in..." : "Login"}
          </button>

          {message && (
            <div className={`lf-message ${isError ? "error" : "success"}`}>
              {message}
            </div>
          )}

          <div className="lf-register">
            Don't have an account? <span onClick={goToRegister}>Register</span>
            {/* Forgot Password Link */}
            {goToForgotPassword && (
              <div style={{ textAlign: "center" }}>
                <span
                  onClick={goToForgotPassword}
                  style={{
                    color: "#0867a7",
                    fontSize: "0.85rem",
                    fontWeight: 600,
                    cursor: "pointer",
                  }}
                >
                  Forgot Password?
                </span>
              </div>
            )}
          </div>
        </div>
      </form>
    </div>
  );
}

export default Login;
