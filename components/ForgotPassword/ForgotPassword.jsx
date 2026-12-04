import { useState } from "react";
import { useFormik } from "formik";
import * as Yup from "yup";
import axios from "axios";
import { useNavigate, Link } from "react-router-dom";
import "./ForgotPassword.css";

const API_BASE = "https://ecommerce.routemisr.com/api/v1";

export default function ForgotPassword() {
  // step: 1 = enter email, 2 = enter reset code, 3 = set new password
  const [step, setStep] = useState(1);
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState(null);
  const navigate = useNavigate();

  // ---------------- STEP 1: send reset code ----------------
  const emailFormik = useFormik({
    initialValues: { email: "" },
    validationSchema: Yup.object({
      email: Yup.string()
        .email("Invalid email address")
        .required("Email is required"),
    }),
    onSubmit: async (values) => {
      try {
        setLoading(true);
        setApiError(null);
        await axios.post(`${API_BASE}/auth/forgotPasswords`, {
          email: values.email,
        });
        setEmail(values.email);
        setStep(2);
      } catch (error) {
        setApiError(
          error.response?.data?.message ||
            "Could not send reset code. Please try again."
        );
      } finally {
        setLoading(false);
      }
    },
  });

  // ---------------- STEP 2: verify reset code ----------------
  const codeFormik = useFormik({
    initialValues: { resetCode: "" },
    validationSchema: Yup.object({
      resetCode: Yup.string()
        .length(6, "Reset code must be 6 digits")
        .required("Reset code is required"),
    }),
    onSubmit: async (values) => {
      try {
        setLoading(true);
        setApiError(null);
        await axios.post(`${API_BASE}/auth/verifyResetCode`, {
          resetCode: values.resetCode,
        });
        setStep(3);
      } catch (error) {
        setApiError(
          error.response?.data?.message ||
            "Invalid or expired code. Please try again."
        );
      } finally {
        setLoading(false);
      }
    },
  });

  // ---------------- STEP 3: set new password ----------------
  const passwordFormik = useFormik({
    initialValues: { newPassword: "", rePassword: "" },
    validationSchema: Yup.object({
      newPassword: Yup.string()
        .matches(
          /^[A-Z][a-z0-9]{5,10}$/,
          "Password must start with uppercase letter, then 5-10 lowercase letters/digits"
        )
        .required("New password is required"),
      rePassword: Yup.string()
        .oneOf([Yup.ref("newPassword")], "Passwords do not match")
        .required("Password confirmation is required"),
    }),
    onSubmit: async (values) => {
      try {
        setLoading(true);
        setApiError(null);
        await axios.put(`${API_BASE}/auth/resetPassword`, {
          email,
          newPassword: values.newPassword,
        });
        navigate("/login");
      } catch (error) {
        setApiError(
          error.response?.data?.message ||
            "Could not reset password. Please try again."
        );
      } finally {
        setLoading(false);
      }
    },
  });

  function fieldError(formik, name) {
    return formik.touched[name] && formik.errors[name] ? (
      <p className="field-error">{formik.errors[name]}</p>
    ) : null;
  }

  return (
    <form className="forgot-password-form">
      <h1>Forgot Password</h1>

      {/* Step indicator */}
      <div className="step-indicator">
        <span className={step >= 1 ? "step active" : "step"}>1</span>
        <span className={step >= 2 ? "step active" : "step"}>2</span>
        <span className={step >= 3 ? "step active" : "step"}>3</span>
      </div>

      {apiError && <p className="api-error">{apiError}</p>}

      {/* -------- STEP 1 -------- */}
      {step === 1 && (
        <form onSubmit={emailFormik.handleSubmit} noValidate>
          <p className="step-hint">
            Enter your account email and we'll send you a 6-digit reset code.
          </p>
          <div className="form-group">
            <label htmlFor="email">Email:</label>
            <input
              id="email"
              name="email"
              type="email"
              placeholder="Email"
              onChange={emailFormik.handleChange}
              onBlur={emailFormik.handleBlur}
              value={emailFormik.values.email}
            />
            {fieldError(emailFormik, "email")}
          </div>
          <button type="submit" disabled={loading}>
            {loading ? "Sending..." : "Send Reset Code"}
          </button>
        </form>
      )}

      {/* -------- STEP 2 -------- */}
      {step === 2 && (
        <form onSubmit={codeFormik.handleSubmit} noValidate>
          <p className="step-hint">
            We sent a code to <strong>{email}</strong>. Check your inbox.
          </p>
          <div className="form-group">
            <label htmlFor="resetCode">Reset Code:</label>
            <input
              id="resetCode"
              name="resetCode"
              type="text"
              inputMode="numeric"
              maxLength={6}
              placeholder="123456"
              onChange={codeFormik.handleChange}
              onBlur={codeFormik.handleBlur}
              value={codeFormik.values.resetCode}
            />
            {fieldError(codeFormik, "resetCode")}
          </div>
          <button type="submit" disabled={loading}>
            {loading ? "Verifying..." : "Verify Code"}
          </button>
          <button
            type="button"
            className="btn-secondary"
            onClick={() => {
              setStep(1);
              setApiError(null);
            }}
          >
            Back
          </button>
        </form>
      )}

      {/* -------- STEP 3 -------- */}
      {step === 3 && (
        <form onSubmit={passwordFormik.handleSubmit} noValidate>
          <p className="step-hint">
            Choose a new password for <strong>{email}</strong>.
          </p>
          <div className="form-group">
            <label htmlFor="newPassword">New Password:</label>
            <input
              id="newPassword"
              name="newPassword"
              type="password"
              placeholder="New Password"
              onChange={passwordFormik.handleChange}
              onBlur={passwordFormik.handleBlur}
              value={passwordFormik.values.newPassword}
            />
            {fieldError(passwordFormik, "newPassword")}
          </div>
          <div className="form-group">
            <label htmlFor="rePassword">Confirm Password:</label>
            <input
              id="rePassword"
              name="rePassword"
              type="password"
              placeholder="Confirm Password"
              onChange={passwordFormik.handleChange}
              onBlur={passwordFormik.handleBlur}
              value={passwordFormik.values.rePassword}
            />
            {fieldError(passwordFormik, "rePassword")}
          </div>
          <button type="submit" disabled={loading}>
            {loading ? "Saving..." : "Reset Password"}
          </button>
        </form>
      )}

      <p className="back-to-login">
        Remembered it? <Link to="/login">Back to Login</Link>
      </p>
    </form>
  );
}