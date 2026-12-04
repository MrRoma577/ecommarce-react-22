import { useState } from "react";
import { useFormik } from "formik";
import * as Yup from "yup";
import axios from "axios";
import { useNavigate, Link } from "react-router-dom";
import "./Register.css";

export default function Register() {
  const [apiError, setApiError] = useState(null);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const validationSchema = Yup.object({
    name: Yup.string()
      .min(3, "Name must be at least 3 characters")
      .required("Name is required"),
    email: Yup.string()
      .email("Invalid email address")
      .required("Email is required"),
    password: Yup.string()
      .matches(
        /^[A-Z][a-z0-9]{5,10}$/,
        "Password must start with uppercase letter, then 5-10 lowercase letters/digits"
      )
      .required("Password is required"),
    rePassword: Yup.string()
      .oneOf([Yup.ref("password")], "Passwords do not match")
      .required("Password confirmation is required"),
    phone: Yup.string()
      .matches(/^01[0125][0-9]{8}$/, "Invalid Egyptian mobile number")
      .required("Phone number is required"),
  });

  async function handleRegister(values) {
    try {
      setLoading(true);
      setApiError(null);
      await axios.post(
        "https://ecommerce.routemisr.com/api/v1/auth/signup",
        values
      );
      navigate("/login");
    } catch (error) {
      setApiError(
        error.response?.data?.message || "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  const formik = useFormik({
    initialValues: {
      name: "",
      email: "",
      password: "",
      rePassword: "",
      phone: "",
    },
    validationSchema,
    onSubmit: handleRegister,
  });

  function fieldError(name) {
    return formik.touched[name] && formik.errors[name] ? (
      <p className="field-error">{formik.errors[name]}</p>
    ) : null;
  }

  return (
    <form className="register-form" onSubmit={formik.handleSubmit}>
      <h2>Register</h2>

      <input
        name="name"
        placeholder="Name"
        onChange={formik.handleChange}
        onBlur={formik.handleBlur}
        value={formik.values.name}
      />
      {fieldError("name")}

      <input
        name="email"
        type="email"
        placeholder="Email"
        onChange={formik.handleChange}
        onBlur={formik.handleBlur}
        value={formik.values.email}
      />
      {fieldError("email")}

      <input
        name="password"
        type="password"
        placeholder="Password"
        onChange={formik.handleChange}
        onBlur={formik.handleBlur}
        value={formik.values.password}
      />
      {fieldError("password")}

      <input
        name="rePassword"
        type="password"
        placeholder="Confirm Password"
        onChange={formik.handleChange}
        onBlur={formik.handleBlur}
        value={formik.values.rePassword}
      />
      {fieldError("rePassword")}

      <input
        name="phone"
        placeholder="Phone"
        onChange={formik.handleChange}
        onBlur={formik.handleBlur}
        value={formik.values.phone}
      />
      {fieldError("phone")}

      {apiError && <p className="api-error">{apiError}</p>}

      <button type="submit" disabled={loading}>
        {loading ? "Registering..." : "Register"}
      </button>

      <p className="login-link">
        Already have an account? <Link to="/login">Login</Link>
      </p>
    </form>
  );
}