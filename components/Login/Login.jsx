import { useState, useContext } from "react";
import { useFormik } from "formik";
import * as Yup from "yup";
import axios from "axios";
import { useNavigate, Link } from "react-router-dom";
import { UserContext } from "../../context/UserContent";
import "./Login.css";

export default function Login() {
  const [apiError, setApiError] = useState(null);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { saveToken } = useContext(UserContext);

  const validationSchema = Yup.object({
    email: Yup.string()
      .email("Invalid email address")
      .required("Email is required"),
    password: Yup.string().required("Password is required"),
  });

 async function handleLogin(values) {
  try {
    setLoading(true);
    setApiError(null);
    const { data } = await axios.post(
      "https://ecommerce.routemisr.com/api/v1/auth/signin",
      values
    );
    // Routemisr returns { token, user: { name, email, role, ... } }
    saveToken(data.token, data.user);
    navigate("/");
  } catch (error) {
    setApiError(
      error.response?.data?.message || "Something went wrong. Please try again."
    );
  } finally {
    setLoading(false);
  }
}

  const formik = useFormik({
    initialValues: { email: "", password: "" },
    validationSchema,
    onSubmit: handleLogin,
  });

  function fieldError(name) {
    return formik.touched[name] && formik.errors[name] ? (
      <p className="field-error">{formik.errors[name]}</p>
    ) : null;
  }

  return (
    <form className="login-form" onSubmit={formik.handleSubmit}>
      <h1>Login</h1>

      <div className="form-group">
        <label htmlFor="email" dir="ltr">Email:</label>
        <input dir="ltr"
          id="email"
          name="email"
          type="email"
          placeholder="Email"
          onChange={formik.handleChange}
          onBlur={formik.handleBlur}
          value={formik.values.email}
        />
        {fieldError("email")}
      </div>

      <div className="form-group">
        <label htmlFor="password" dir="ltr">Password:</label>
        <input dir="ltr"
          id="password"
          name="password"
          type="password"
          placeholder="Password"
          onChange={formik.handleChange}
          onBlur={formik.handleBlur}
          value={formik.values.password}
        />
        {fieldError("password")}
      </div>

      {apiError && <p className="api-error">{apiError}</p>}

      <button type="submit" disabled={loading}>
        {loading ? "Logging in..." : "Login"}
      </button>

      <p className="register-link">
        Don't have an account? <Link to="/register">Register</Link>
      </p>
      <p className="register-link">
        <Link to="/forgot-password">Forgot Password?</Link>
      </p>
     
    </form>
  );
}