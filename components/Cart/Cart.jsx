import { Link, useNavigate } from "react-router-dom";
import useCart from "../../hooks/useCart";
import EmptyState from "../EmptyState/EmptyState";
import Loader from "../Loader/Loader";
import "./Cart.css";

export default function Cart() {
  const {
    cartItems,
    cartCount,
    totalPrice,
    loading,
    error,
    updateCartItem,
    removeFromCart,
    clearCart,
  } = useCart();

  const navigate = useNavigate();

  async function handleQtyChange(productId, nextCount) {
    if (nextCount < 1) return;
    await updateCartItem(productId, nextCount);
  }

  async function handleRemove(productId) {
    await removeFromCart(productId);
  }

  async function handleClear() {
    if (window.confirm("Remove all items from your cart?")) {
      await clearCart();
    }
  }

  // ----- loading (initial fetch) -----
  if (loading && cartItems.length === 0) {
    return <Loader label="Loading your cart..." />;
  }

  // ----- error -----
  if (error && cartItems.length === 0) {
    return <p className="api-error cart__error">{error}</p>;
  }

  // ----- empty -----
  if (cartItems.length === 0) {
    return (
      <div className="cart-page">
        <h1 className="cart-page__title">Your Cart</h1>
        <EmptyState
          icon="🛒"
          title="Your cart is empty"
          message="Browse products and add something to get started."
          action={
            <Link to="/products" className="btn-primary">
              Shop Products
            </Link>
          }
        />
      </div>
    );
  }

  // ----- filled -----
  return (
    <div className="cart-page">
      <div className="cart-page__head">
        <h1 className="cart-page__title">
          Your Cart <span className="cart-page__count">({cartCount} items)</span>
        </h1>
        <button
          type="button"
          className="cart-page__clear"
          onClick={handleClear}
          disabled={loading}
        >
          Clear Cart
        </button>
      </div>

      <div className="cart-layout">
        {/* -------- Items list -------- */}
        <div className="cart-items">
          {cartItems.map((item) => {
            const product = item.product || {};
            const id = product._id || product.id || item._id;
            const price = product.price || 0;
            const image = product.imageCover || product.images?.[0];

            return (
              <div key={id} className="cart-item">
                <Link to={`/products/${id}`} className="cart-item__media">
                  <img src={image} alt={product.title} loading="lazy" />
                </Link>

                <div className="cart-item__info">
                  <Link
                    to={`/products/${id}`}
                    className="cart-item__title"
                  >
                    {product.title}
                  </Link>
                  <p className="cart-item__category">
                    {product.category?.name || "FreshCart"}
                  </p>
                  <p className="cart-item__unit-price">{price} EGP</p>
                </div>

                <div className="cart-item__qty">
                  <button
                    type="button"
                    onClick={() => handleQtyChange(id, item.count - 1)}
                    disabled={loading || item.count <= 1}
                    aria-label="Decrease quantity"
                  >
                    −
                  </button>
                  <span>{item.count}</span>
                  <button
                    type="button"
                    onClick={() => handleQtyChange(id, item.count + 1)}
                    disabled={loading}
                    aria-label="Increase quantity"
                  >
                    +
                  </button>
                </div>

                <div className="cart-item__subtotal">
                  {(price * item.count).toFixed(2)} EGP
                </div>

                <button
                  type="button"
                  className="cart-item__remove"
                  onClick={() => handleRemove(id)}
                  disabled={loading}
                  aria-label="Remove item"
                  title="Remove item"
                >
                  ✕
                </button>
              </div>
            );
          })}
        </div>

        {/* -------- Summary -------- */}
        <aside className="cart-summary">
          <h2>Order Summary</h2>
          <div className="cart-summary__row">
            <span>Items</span>
            <span>{cartCount}</span>
          </div>
          <div className="cart-summary__row">
            <span>Subtotal</span>
            <span>{totalPrice.toFixed(2)} EGP</span>
          </div>
          <div className="cart-summary__row">
            <span>Shipping</span>
            <span className="cart-summary__free">Free</span>
          </div>
          <div className="cart-summary__divider" />
          <div className="cart-summary__row cart-summary__row--total">
            <span>Total</span>
            <span>{totalPrice.toFixed(2)} EGP</span>
          </div>

          <button
            type="button"
            className="btn-primary cart-summary__checkout"
            onClick={() => navigate("/checkout")}
            disabled={loading}
          >
            Proceed to Checkout
          </button>

          <Link to="/products" className="cart-summary__continue">
            ← Continue shopping
          </Link>
        </aside>
      </div>
    </div>
  );
}