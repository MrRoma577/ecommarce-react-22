import { useState, useContext } from "react";
import { useFormik } from "formik";
import * as Yup from "yup";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { UserContext } from "../../context/UserContent";
import "./ChangePassword.css";

const API_BASE = "https://ecommerce.routemisr.com/api/v1";

export default function ChangePassword() {
  const { token, removeToken } = useContext(UserContext);
  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState(null);
  const [successMsg, setSuccessMsg] = useState(null);
  const navigate = useNavigate();

  const validationSchema = Yup.object({
    currentPassword: Yup.string().required("Current password is required"),
    password: Yup.string()
      .matches(
        /^[A-Z][a-z0-9]{5,10}$/,
        "Password must start with uppercase letter, then 5-10 lowercase letters/digits"
      )
      .required("New password is required"),
    rePassword: Yup.string()
      .oneOf([Yup.ref("password")], "Passwords do not match")
      .required("Password confirmation is required"),
  });

  const formik = useFormik({
    initialValues: {
      currentPassword: "",
      password: "",
      rePassword: "",
    },
    validationSchema,
    onSubmit: async (values) => {
      try {
        setLoading(true);
        setApiError(null);
        setSuccessMsg(null);
        await axios.put(`${API_BASE}/users/changeMyPassword`, values, {
          headers: { token },
        });
        setSuccessMsg("Password changed successfully. Redirecting to login...");
        // Force re-login for security
        setTimeout(() => {
          removeToken();
          navigate("/login");
        }, 1500);
      } catch (error) {
        setApiError(
          error.response?.data?.message ||
            "Could not change password. Please check your current password."
        );
      } finally {
        setLoading(false);
      }
    },
  });

  function fieldError(name) {
    return formik.touched[name] && formik.errors[name] ? (
      <p className="field-error">{formik.errors[name]}</p>
    ) : null;
  }

  return (
    <div className="change-password-page">
      <form className="change-password-form" onSubmit={formik.handleSubmit}>
        <h1>Change Password</h1>
        <p className="page-hint">
          For your security, you'll be logged out after changing your password.
        </p>

        {apiError && <p className="api-error">{apiError}</p>}
        {successMsg && <p className="success-msg">{successMsg}</p>}

        <div className="form-group">
          <label htmlFor="currentPassword">Current Password:</label>
          <input
            id="currentPassword"
            name="currentPassword"
            type="password"
            placeholder="Current Password"
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            value={formik.values.currentPassword}
          />
          {fieldError("currentPassword")}
        </div>

        <div className="form-group">
          <label htmlFor="password">New Password:</label>
          <input
            id="password"
            name="password"
            type="password"
            placeholder="New Password"
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            value={formik.values.password}
          />
          {fieldError("password")}
        </div>

        <div className="form-group">
          <label htmlFor="rePassword">Confirm New Password:</label>
          <input
            id="rePassword"
            name="rePassword"
            type="password"
            placeholder="Confirm New Password"
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            value={formik.values.rePassword}
          />
          {fieldError("rePassword")}
        </div>

        <button type="submit" disabled={loading}>
          {loading ? "Saving..." : "Change Password"}
        </button>
      </form>
    </div>
  );
}