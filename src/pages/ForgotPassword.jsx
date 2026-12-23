import { useState, useEffect } from "react";
import useAuth from "../context/useAuth";
import FormField from "../components/FormField";
import PasswordInput from "../components/PasswordInput";
import "../css/ForgotPassword.css";

export default function ForgotPassword({ goToLogin }) {
  const { forgotPassword, verifyOtp, resetPassword } = useAuth();

  // Steps: 1 = Enter Mobile, 2 = Verify OTP, 3 = Set New Password
  const [step, setStep] = useState(1);

  const [mobileNumber, setMobileNumber] = useState("");
  const [otp, setOtp] = useState("");
  const [devOtp, setDevOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [resendTimer, setResendTimer] = useState(0);
  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Countdown timer for Resend OTP
  useEffect(() => {
    if (resendTimer <= 0) return;
    const interval = setInterval(() => {
      setResendTimer((prev) => prev - 1);
    }, 1000);
    return () => clearInterval(interval);
  }, [resendTimer]);

  const clearAlert = () => {
    if (message) {
      setMessage("");
      setIsError(false);
    }
  };

  const extractError = (err, fallback) => {
    return (
      err.response?.data?.message ||
      err.response?.data?.title ||
      (typeof err.response?.data === "string" ? err.response.data : null) ||
      fallback
    );
  };

  // STEP 1: Generate / Send OTP
  const handleSendOtp = async (e) => {
    if (e) e.preventDefault();
    clearAlert();

    const cleanedMobile = mobileNumber.trim();
    if (!/^\d{10}$/.test(cleanedMobile)) {
      setIsError(true);
      setMessage("Please enter a valid 10-digit mobile number.");
      return;
    }

    try {
      setSubmitting(true);
      const res = await forgotPassword(cleanedMobile);

      if (res?.success === false) {
        setIsError(true);
        setMessage(res.message || "Mobile number not registered.");
        return;
      }

      if (res?.otp) {
        setDevOtp(res.otp);
      }

      setIsError(false);
      setMessage(res?.message || "OTP generated successfully.");
      setResendTimer(30);
      setStep(2);
    } catch (err) {
      setIsError(true);
      setMessage(extractError(err, "Failed to send OTP. Check mobile number."));
    } finally {
      setSubmitting(false);
    }
  };

  // STEP 2: Verify OTP
  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    clearAlert();

    const cleanedOtp = otp.trim();
    if (!/^\d{4,6}$/.test(cleanedOtp)) {
      setIsError(true);
      setMessage("Please enter a valid OTP.");
      return;
    }

    try {
      setSubmitting(true);
      const res = await verifyOtp(mobileNumber.trim(), cleanedOtp);

      if (res?.success === false) {
        setIsError(true);
        setMessage(res.message || "Invalid or expired OTP.");
        return;
      }

      setIsError(false);
      setMessage(res?.message || "OTP verified successfully.");
      setStep(3);
    } catch (err) {
      setIsError(true);
      setMessage(extractError(err, "Invalid or expired OTP."));
    } finally {
      setSubmitting(false);
    }
  };

  // STEP 3: Reset Password
  const handleResetPassword = async (e) => {
    e.preventDefault();
    clearAlert();

    if (!newPassword || !confirmPassword) {
      setIsError(true);
      setMessage("Both password fields are required.");
      return;
    }
    if (newPassword.length < 6) {
      setIsError(true);
      setMessage("New password must be at least 6 characters long.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setIsError(true);
      setMessage("New password and confirm password do not match.");
      return;
    }

    try {
      setSubmitting(true);
      const res = await resetPassword({
        mobileNumber: mobileNumber.trim(),
        otp: otp.trim(),
        newPassword,
        confirmPassword,
      });

      if (res?.success === false) {
        setIsError(true);
        setMessage(res.message || "Failed to update password.");
        return;
      }

      const successText =
        typeof res === "string"
          ? res
          : res?.message || "Password updated successfully!";

      setIsError(false);
      setMessage(`${successText} Redirecting to login...`);

      setTimeout(() => {
        if (goToLogin) goToLogin();
      }, 2000);
    } catch (err) {
      setIsError(true);
      setMessage(extractError(err, "Unable to reset password. Try again."));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fp-container">
      <div className="fp-card">
        <div className="fp-header">Reset Password</div>

        {/* 3-Step Progress Indicator */}
        <div className="fp-stepper">
          <div
            className={`fp-step ${step >= 1 ? "active" : ""} ${step > 1 ? "done" : ""}`}
          >
            <span className="fp-step-circle">{step > 1 ? "✓" : "1"}</span>
            <span className="fp-step-label">Mobile</span>
          </div>
          <div className={`fp-step-line ${step >= 2 ? "active" : ""}`} />
          <div
            className={`fp-step ${step >= 2 ? "active" : ""} ${step > 2 ? "done" : ""}`}
          >
            <span className="fp-step-circle">{step > 2 ? "✓" : "2"}</span>
            <span className="fp-step-label">Verify OTP</span>
          </div>
          <div className={`fp-step-line ${step >= 3 ? "active" : ""}`} />
          <div className={`fp-step ${step >= 3 ? "active" : ""}`}>
            <span className="fp-step-circle">3</span>
            <span className="fp-step-label">New Password</span>
          </div>
        </div>

        <div className="fp-body">
          {/* STEP 1 FORM */}
          {step === 1 && (
            <form onSubmit={handleSendOtp} noValidate>
              <p className="fp-subtitle">
                Enter your registered mobile number to receive a verification
                OTP.
              </p>

              <FormField prefix="fp" label="Mobile Number" required>
                <input
                  type="text"
                  className="fp-input"
                  name="mobileNumber"
                  inputMode="numeric"
                  maxLength={10}
                  placeholder="Enter 10-digit mobile number"
                  value={mobileNumber}
                  onChange={(e) => {
                    setMobileNumber(e.target.value.replace(/\D/g, ""));
                    clearAlert();
                  }}
                  disabled={submitting}
                />
              </FormField>

              {message && (
                <div className={`fp-message ${isError ? "error" : "success"}`}>
                  {message}
                </div>
              )}

              <button type="submit" className="fp-btn" disabled={submitting}>
                {submitting ? "Sending OTP..." : "Send OTP"}
              </button>
            </form>
          )}

          {/* STEP 2 FORM */}
          {step === 2 && (
            <form onSubmit={handleVerifyOtp} noValidate>
              <p className="fp-subtitle">
                Enter the OTP sent to <strong>+91 {mobileNumber}</strong>{" "}
                <button
                  type="button"
                  className="fp-link-btn"
                  onClick={() => {
                    setStep(1);
                    setOtp("");
                    setDevOtp("");
                    clearAlert();
                  }}
                  disabled={submitting}
                >
                  Change
                </button>
              </p>

              {devOtp && (
                <div className="fp-dev-otp">
                  Test OTP: <strong>{devOtp}</strong>
                </div>
              )}

              <FormField prefix="fp" label="Enter OTP" required>
                <input
                  type="text"
                  className="fp-input fp-otp-input"
                  name="otp"
                  inputMode="numeric"
                  maxLength={6}
                  placeholder="• • • • • •"
                  value={otp}
                  onChange={(e) => {
                    setOtp(e.target.value.replace(/\D/g, ""));
                    clearAlert();
                  }}
                  disabled={submitting}
                />
              </FormField>

              <div className="fp-resend-row">
                {resendTimer > 0 ? (
                  <span className="fp-timer">Resend OTP in {resendTimer}s</span>
                ) : (
                  <button
                    type="button"
                    className="fp-link-btn"
                    onClick={handleSendOtp}
                    disabled={submitting}
                  >
                    Resend OTP
                  </button>
                )}
              </div>

              {message && (
                <div className={`fp-message ${isError ? "error" : "success"}`}>
                  {message}
                </div>
              )}

              <button type="submit" className="fp-btn" disabled={submitting}>
                {submitting ? "Verifying..." : "Verify OTP"}
              </button>
            </form>
          )}

          {/* STEP 3 FORM */}
          {step === 3 && (
            <form onSubmit={handleResetPassword} noValidate>
              <p className="fp-subtitle">
                OTP verified for <strong>{mobileNumber}</strong>. Create a new
                password below.
              </p>

              <div className="fp-stack">
                <FormField prefix="fp" label="New Password" required>
                  <PasswordInput
                    prefix="fp"
                    name="newPassword"
                    value={newPassword}
                    onChange={(e) => {
                      setNewPassword(e.target.value);
                      clearAlert();
                    }}
                    disabled={submitting}
                  />
                </FormField>

                <FormField prefix="fp" label="Confirm Password" required>
                  <PasswordInput
                    prefix="fp"
                    name="confirmPassword"
                    value={confirmPassword}
                    onChange={(e) => {
                      setConfirmPassword(e.target.value);
                      clearAlert();
                    }}
                    disabled={submitting}
                  />
                </FormField>
              </div>

              {message && (
                <div className={`fp-message ${isError ? "error" : "success"}`}>
                  {message}
                </div>
              )}

              <button type="submit" className="fp-btn" disabled={submitting}>
                {submitting ? "Updating Password..." : "Reset Password"}
              </button>
            </form>
          )}

          {/* Back to Login Footer */}
          {goToLogin && (
            <div className="fp-footer">
              Remembered your password?{" "}
              <span onClick={goToLogin}>Back to Login</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
