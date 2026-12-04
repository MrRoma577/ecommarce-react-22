import { useEffect, useState, useContext } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { UserContext } from "../../context/UserContent";
import { getUserOrders } from "../../services/ordersApi";
import EmptyState from "../EmptyState/EmptyState";
import Loader from "../Loader/Loader";
import "./Orders.css";

export default function Orders() {
  const { user } = useContext(UserContext);
  const [searchParams] = useSearchParams();
  const justPlaced = searchParams.get("success") === "true";

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [expanded, setExpanded] = useState(null);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      // If user is not yet available, give UserContext a moment, then bail cleanly
      if (!user) {
        const t = setTimeout(() => {
          if (!cancelled) {
            setLoading(false);
            setError("Please log in again to view your orders.");
          }
        }, 1200);
        return () => clearTimeout(t);
      }

      if (!user._id) {
        if (!cancelled) {
          setLoading(false);
          setError("Could not identify your account. Please log in again.");
        }
        return;
      }

      try {
        setLoading(true);
        setError(null);
        const res = await getUserOrders(user._id);
        if (!cancelled) {
          setOrders(Array.isArray(res) ? res : res?.data || []);
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err.response?.data?.message ||
              "Could not load your orders. Please try again."
          );
          setOrders([]);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [user]);

  // ---- Loading ----
  if (loading) return <Loader label="Loading your orders..." />;

  // ---- Error ----
  if (error) {
    return (
      <div className="orders-page">
        <p className="api-error orders-page__error">{error}</p>
        <div style={{ textAlign: "center", marginTop: "1rem" }}>
          <Link to="/login" className="btn-primary">
            Go to Login
          </Link>
        </div>
      </div>
    );
  }

  // ---- Success ----
  return (
    <div className="orders-page">
      <header className="orders-page__head">
        <h1>My Orders</h1>
      </header>

      {justPlaced && (
        <div className="orders-page__success">
          🎉 Your order was placed successfully! Thank you for shopping with
          FreshCart.
        </div>
      )}

      {orders.length === 0 ? (
        <EmptyState
          icon="📦"
          title="No orders yet"
          message="Once you place an order, it will appear here."
          action={
            <Link to="/products" className="btn-primary">
              Start Shopping
            </Link>
          }
        />
      ) : (
        <div className="orders-list">
          {orders.map((order) => {
            const isOpen = expanded === order._id;
            const firstItem = order.cartItems?.[0]?.product || {};
            const itemCount =
              order.cartItems?.reduce(
                (sum, i) => sum + (i.count || 0),
                0
              ) || 0;

            return (
              <div key={order._id} className="order-card">
                <button
                  type="button"
                  className="order-card__header"
                  onClick={() =>
                    setExpanded(isOpen ? null : order._id)
                  }
                >
                  <div className="order-card__main">
                    <img
                      src={
                        firstItem.imageCover ||
                        firstItem.images?.[0] ||
                        "https://via.placeholder.com/60x60?text=Order"
                      }
                      alt={firstItem.title || "Order"}
                      className="order-card__thumb"
                    />
                    <div className="order-card__meta">
                      <p className="order-card__id">
                        Order #{order._id?.slice(-8).toUpperCase()}
                      </p>
                      <p className="order-card__date">
                        {new Date(order.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                  </div>

                  <div className="order-card__summary">
                    <span className="order-card__total">
                      {order.totalOrderPrice?.toFixed(2)} EGP
                    </span>
                    <span className="order-card__items-count">
                      {itemCount} item{itemCount !== 1 ? "s" : ""}
                    </span>
                  </div>

                  <div className="order-card__status">
                    <span
                      className={`order-status ${
                        order.isPaid
                          ? "order-status--paid"
                          : order.isDelivered
                          ? "order-status--delivered"
                          : "order-status--pending"
                      }`}
                    >
                      {order.isPaid
                        ? "Paid"
                        : order.isDelivered
                        ? "Delivered"
                        : "Pending"}
                    </span>
                    <span className="order-card__payment">
                      {order.paymentMethodType === "card"
                        ? "💳 Card"
                        : "💵 Cash"}
                    </span>
                  </div>

                  <span
                    className={`order-card__chevron ${
                      isOpen ? "open" : ""
                    }`}
                  >
                    ▾
                  </span>
                </button>

                {isOpen && (
                  <div className="order-card__body">
                    <h4>Items</h4>
                    <ul className="order-card__items">
                      {order.cartItems?.map((item, idx) => {
                        const p = item.product || {};
                        return (
                          <li key={idx} className="order-card__item">
                            <img
                              src={p.imageCover || p.images?.[0]}
                              alt={p.title}
                              className="order-card__item-img"
                            />
                            <span className="order-card__item-title">
                              {p.title}
                            </span>
                            <span className="order-card__item-qty">
                              ×{item.count}
                            </span>
                            <span className="order-card__item-price">
                              {(p.price * item.count).toFixed(2)} EGP
                            </span>
                          </li>
                        );
                      })}
                    </ul>

                    <h4>Shipping Address</h4>
                    <address className="order-card__address">
                      {order.shippingAddress?.details}
                      {order.shippingAddress?.street && (
                        <>
                          <br />
                          {order.shippingAddress.street}
                        </>
                      )}
                      {order.shippingAddress?.city && (
                        <>
                          <br />
                          {order.shippingAddress.city}{" "}
                          {order.shippingAddress?.postalCode || ""}
                        </>
                      )}
                      {order.shippingAddress?.phone && (
                        <>
                          <br />
                          📞 {order.shippingAddress.phone}
                        </>
                      )}
                    </address>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}