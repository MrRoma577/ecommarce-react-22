import { useEffect, useState, useContext } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { UserContext } from "../../context/UserContent";
import useCart from "../../hooks/useCart";
import "./OrderSuccess.css";

export default function OrderSuccess() {
  const [searchParams] = useSearchParams();
  const { user } = useContext(UserContext);
  const { clearCart } = useCart();
  const [cleared, setCleared] = useState(false);

  const success = searchParams.get("success") === "true";
  const cancelled = searchParams.get("canceled") === "true";

  // If returning from a successful Stripe payment, clear the cart
  useEffect(() => {
    if (success && !cleared) {
      clearCart().finally(() => setCleared(true));
    }
  }, [success, cleared, clearCart]);

  return (
    <div className="order-success-page">
      <div className="order-success-card">
        {success && (
          <>
            <div className="order-success-icon order-success-icon--success">
              ✓
            </div>
            <h1>Payment Successful!</h1>
            <p>
              Thank you{user?.name ? `, ${user.name}` : ""}! Your order has
              been placed successfully.
            </p>
            <p className="order-success-note">
              You'll receive a confirmation email shortly. You can track your
              order from "My Orders".
            </p>
            <div className="order-success-actions">
              <Link to="/orders" className="btn-primary">
                View My Orders
              </Link>
              <Link to="/products" className="btn-outline">
                Continue Shopping
              </Link>
            </div>
          </>
        )}

        {cancelled && (
          <>
            <div className="order-success-icon order-success-icon--cancel">
              ✕
            </div>
            <h1>Payment Cancelled</h1>
            <p>Your payment was cancelled. No charges were made.</p>
            <p className="order-success-note">
              Your cart is still intact — you can try checking out again
              whenever you're ready.
            </p>
            <div className="order-success-actions">
              <Link to="/cart" className="btn-primary">
                Back to Cart
              </Link>
              <Link to="/products" className="btn-outline">
                Continue Shopping
              </Link>
            </div>
          </>
        )}

        {!success && !cancelled && (
          <>
            <div className="order-success-icon order-success-icon--neutral">
              ℹ
            </div>
            <h1>Order Status</h1>
            <p>No order result found.</p>
            <div className="order-success-actions">
              <Link to="/" className="btn-primary">
                Go Home
              </Link>
            </div>
          </>
        )}
      </div>
    </div>
  );
}