import { useState } from "react";
import useAuth from "../context/useAuth";
import FormField from "../components/FormField";
import PasswordInput from "../components/PasswordInput";
import "../css/ChangePassword.css";
import { Navigate } from "react-router-dom";
export default function ChangePassword({ onBack }) {
  const { changePassword, logout } = useAuth();

  const [formData, setFormData] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
    if (message) {
      setMessage("");
      setIsError(false);
    }
  };

  const validateForm = () => {
    if (
      !formData.currentPassword ||
      !formData.newPassword ||
      !formData.confirmPassword
    ) {
      return "All fields are required.";
    }
    if (formData.newPassword.length < 6) {
      return "New password must be at least 6 characters long.";
    }
    if (formData.currentPassword === formData.newPassword) {
      return "New password cannot be the same as the current password.";
    }
    if (formData.newPassword !== formData.confirmPassword) {
      return "New password and confirm password do not match.";
    }
    return null;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");
    setIsError(false);

    const validationError = validateForm();
    if (validationError) {
      setIsError(true);
      setMessage(validationError);
      return;
    }

    try {
      setSubmitting(true);
      const res = await changePassword(formData);

      if (res?.success) {
        setIsError(false);
        setMessage(
          (res.message || "Password Updated successfully!") +
            " Logging out for security...",
        );
        setFormData({
          currentPassword: "",
          newPassword: "",
          confirmPassword: "",
        });

        setTimeout(() => {
          logout();
          if (onBack) onBack();
        }, 2000);
     <navigator to="/Login"></navigator>
      } else {
        setIsError(true);
        setMessage(res?.message || "Failed to change password.");
      }
    } catch (err) {
      console.error("Change Password Error:", err.response || err);
      setIsError(true);
      const backendError =
        err.response?.data?.message ||
        err.response?.data?.title ||
        (typeof err.response?.data === "string" ? err.response.data : null);

      setMessage(backendError || "Invalid current password or server error.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="cp-container">
      <div className="cp-card">
        <div className="cp-header">Change Password</div>

        <form className="cp-body" onSubmit={handleSubmit} noValidate>
          <p className="cp-subtitle">
            Enter your current password and choose a strong new password.
          </p>

          <div className="cp-stack">
            <FormField prefix="cp" label="Current Password" required>
              <PasswordInput
                prefix="cp"
                name="currentPassword"
                value={formData.currentPassword}
                onChange={handleChange}
                disabled={submitting}
              />
            </FormField>

            <FormField prefix="cp" label="New Password" required>
              <PasswordInput
                prefix="cp"
                name="newPassword"
                value={formData.newPassword}
                onChange={handleChange}
                disabled={submitting}
              />
            </FormField>

            <FormField prefix="cp" label="Confirm New Password" required>
              <PasswordInput
                prefix="cp"
                name="confirmPassword"
                value={formData.confirmPassword}
                onChange={handleChange}
                disabled={submitting}
              />
            </FormField>
          </div>

          {message && (
            <div className={`cp-message ${isError ? "error" : "success"}`}>
              {message}
            </div>
          )}

          <div className="cp-actions">
            {onBack && (
              <button
                type="button"
                className="cp-btn-cancel"
                onClick={onBack}
                disabled={submitting}
              >
                Cancel
              </button>
            )}
            <button
              type="submit"
              className="cp-btn-submit"
              disabled={submitting}
            >
              {submitting ? "Updating..." : "Update Password"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
