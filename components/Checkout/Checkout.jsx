import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useFormik } from "formik";
import * as Yup from "yup";
import useCart from "../../hooks/useCart";
import { UserContext } from "../../context/UserContent";
import {
  createCashOrder,
  createCheckoutSession,
} from "../../services/ordersApi";
import EmptyState from "../EmptyState/EmptyState";
import Loader from "../Loader/Loader";
import { useContext } from "react";
import "./Checkout.css";

const RETURN_URL = `${window.location.origin}/order-success`;

export default function Checkout() {
  const { cart, cartItems, totalPrice, loading, clearCart } = useCart();
  const { user } = useContext(UserContext);
  const navigate = useNavigate();

  const [paymentMethod, setPaymentMethod] = useState("cash");
  const [submitting, setSubmitting] = useState(false);
  const [apiError, setApiError] = useState(null);

  const formik = useFormik({
    initialValues: {
      details: user?.email || "",
      phone: user?.phone || "",
      city: "",
      postalCode: "",
      street: "",
    },
    validationSchema: Yup.object({
      details: Yup.string().required("Address details are required"),
      phone: Yup.string()
        .matches(/^01[0125][0-9]{8}$/, "Invalid Egyptian mobile number")
        .required("Phone is required"),
      city: Yup.string().required("City is required"),
      postalCode: Yup.string()
        .matches(/^\d{5}$/, "Postal code must be 5 digits")
        .required("Postal code is required"),
      street: Yup.string().required("Street is required"),
    }),
    onSubmit: async (values) => {
      try {
        setSubmitting(true);
        setApiError(null);
        const cartId = cart?._id;
        if (!cartId) throw new Error("No cart found");

        const shippingAddress = {
          details: values.details,
          phone: values.phone,
          city: values.city,
          postalCode: values.postalCode,
          street: values.street,
        };

        if (paymentMethod === "cash") {
          await createCashOrder(cartId, shippingAddress);
          await clearCart();
          navigate("/orders?success=true");
        } else {
          const res = await createCheckoutSession(cartId, RETURN_URL);
          const sessionUrl = res?.session?.url || res?.data?.session?.url;
          if (!sessionUrl) {
            throw new Error("Could not start Stripe checkout session");
          }
          // Stripe will redirect back to RETURN_URL
          window.location.href = sessionUrl;
        }
      } catch (err) {
        setApiError(
          err.response?.data?.message ||
            err.message ||
            "Could not place the order. Please try again."
        );
        setSubmitting(false);
      }
    },
  });

  function fieldError(name) {
    return formik.touched[name] && formik.errors[name] ? (
      <p className="field-error">{formik.errors[name]}</p>
    ) : null;
  }

  // ----- guards -----
  if (loading && cartItems.length === 0) {
    return <Loader label="Loading checkout..." />;
  }

  if (cartItems.length === 0) {
    return (
      <div className="checkout-page">
        <h1 className="checkout-page__title">Checkout</h1>
        <EmptyState
          icon="🛒"
          title="Your cart is empty"
          message="Add some products before proceeding to checkout."
          action={
            <Link to="/products" className="btn-primary">
              Shop Products
            </Link>
          }
        />
      </div>
    );
  }

  return (
    <div className="checkout-page">
      <nav className="checkout-page__crumbs">
        <Link to="/cart">Cart</Link>
        <span>/</span>
        <span>Checkout</span>
      </nav>

      <h1 className="checkout-page__title">Checkout</h1>

      <div className="checkout-layout">
        {/* ---- Shipping form ---- */}
        <form className="checkout-form" onSubmit={formik.handleSubmit}>
          <h2 className="checkout-form__heading">Shipping Address</h2>

          <div className="form-group">
            <label htmlFor="details">Address Details:</label>
            <input
              id="details"
              name="details"
              type="text"
              placeholder="Apartment, building, floor..."
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              value={formik.values.details}
            />
            {fieldError("details")}
          </div>

          <div className="form-group">
            <label htmlFor="phone">Phone:</label>
            <input
              id="phone"
              name="phone"
              type="tel"
              placeholder="01012345678"
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              value={formik.values.phone}
            />
            {fieldError("phone")}
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="city">City:</label>
              <input
                id="city"
                name="city"
                type="text"
                placeholder="Cairo"
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                value={formik.values.city}
              />
              {fieldError("city")}
            </div>
            <div className="form-group">
              <label htmlFor="postalCode">Postal Code:</label>
              <input
                id="postalCode"
                name="postalCode"
                type="text"
                placeholder="11511"
                maxLength={5}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                value={formik.values.postalCode}
              />
              {fieldError("postalCode")}
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="street">Street:</label>
            <input
              id="street"
              name="street"
              type="text"
              placeholder="Street name and number"
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              value={formik.values.street}
            />
            {fieldError("street")}
          </div>

          {/* ---- Payment method ---- */}
          <div className="checkout-form__payment">
            <h3>Payment Method</h3>
            <label
              className={`payment-option ${
                paymentMethod === "cash" ? "payment-option--active" : ""
              }`}
            >
              <input
                type="radio"
                name="paymentMethod"
                value="cash"
                checked={paymentMethod === "cash"}
                onChange={() => setPaymentMethod("cash")}
              />
              <span className="payment-option__icon">💵</span>
              <span className="payment-option__label">
                Cash on Delivery
              </span>
              <span className="payment-option__hint">
                Pay when your order arrives
              </span>
            </label>

            <label
              className={`payment-option ${
                paymentMethod === "online" ? "payment-option--active" : ""
              }`}
            >
              <input
                type="radio"
                name="paymentMethod"
                value="online"
                checked={paymentMethod === "online"}
                onChange={() => setPaymentMethod("online")}
              />
              <span className="payment-option__icon">💳</span>
              <span className="payment-option__label">
                Pay Online (Stripe)
              </span>
              <span className="payment-option__hint">
                Secure card payment
              </span>
            </label>
          </div>

          {apiError && <p className="api-error">{apiError}</p>}

          <button type="submit" className="checkout-form__submit" disabled={submitting}>
            {submitting
              ? "Placing order..."
              : paymentMethod === "cash"
              ? "Place Order (Cash)"
              : "Proceed to Payment"}
          </button>
        </form>

        {/* ---- Summary ---- */}
        <aside className="checkout-summary">
          <h2>Order Summary</h2>
          <div className="checkout-summary__items">
            {cartItems.map((item) => {
              const p = item.product || {};
              const id = p._id || p.id || item._id;
              return (
                <div key={id} className="checkout-summary__item">
                  <img
                    src={p.imageCover || p.images?.[0]}
                    alt={p.title}
                    className="checkout-summary__item-img"
                  />
                  <div className="checkout-summary__item-info">
                    <span className="checkout-summary__item-title">
                      {p.title}
                    </span>
                    <span className="checkout-summary__item-qty">
                      Qty: {item.count}
                    </span>
                  </div>
                  <span className="checkout-summary__item-price">
                    {(p.price * item.count).toFixed(2)} EGP
                  </span>
                </div>
              );
            })}
          </div>

          <div className="checkout-summary__divider" />

          <div className="checkout-summary__row">
            <span>Subtotal</span>
            <span>{totalPrice.toFixed(2)} EGP</span>
          </div>
          <div className="checkout-summary__row">
            <span>Shipping</span>
            <span className="checkout-summary__free">Free</span>
          </div>
          <div className="checkout-summary__divider" />
          <div className="checkout-summary__row checkout-summary__row--total">
            <span>Total</span>
            <span>{totalPrice.toFixed(2)} EGP</span>
          </div>
        </aside>
      </div>
    </div>
  );
}