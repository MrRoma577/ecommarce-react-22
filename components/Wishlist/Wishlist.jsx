import { Link } from "react-router-dom";
import useWishlist from "../../hooks/useWishlist";
import useCart from "../../hooks/useCart";
import EmptyState from "../EmptyState/EmptyState";
import Loader from "../Loader/Loader";
import "./Wishlist.css";

export default function Wishlist() {
  const {
    wishlist,
    wishlistCount,
    loading,
    error,
    removeFromWishlist,
  } = useWishlist();
  const { addToCart } = useCart();

  async function handleMoveToCart(productId) {
    const result = await addToCart(productId, 1);
    if (result.ok) {
      // Optionally remove from wishlist once added to cart
      await removeFromWishlist(productId);
    }
  }

  if (loading && wishlist.length === 0) {
    return <Loader label="Loading your wishlist..." />;
  }

  if (error && wishlist.length === 0) {
    return <p className="api-error wishlist-page__error">{error}</p>;
  }

  if (wishlist.length === 0) {
    return (
      <div className="wishlist-page">
        <h1 className="wishlist-page__title">Your Wishlist</h1>
        <EmptyState
          icon="💚"
          title="Your wishlist is empty"
          message="Tap the heart on any product to save it here for later."
          action={
            <Link to="/products" className="btn-primary">
              Browse Products
            </Link>
          }
        />
      </div>
    );
  }

  return (
    <div className="wishlist-page">
      <div className="wishlist-page__head">
        <h1 className="wishlist-page__title">
          Your Wishlist{" "}
          <span className="wishlist-page__count">({wishlistCount} items)</span>
        </h1>
      </div>

      <div className="wishlist-grid">
        {wishlist.map((product) => {
          const id = product._id || product.id;
          const image =
            product.imageCover ||
            product.images?.[0] ||
            "https://via.placeholder.com/300x300?text=No+Image";

          return (
            <div key={id} className="wishlist-card">
              <Link to={`/products/${id}`} className="wishlist-card__media">
                <img src={image} alt={product.title} loading="lazy" />
              </Link>

              <div className="wishlist-card__body">
                <p className="wishlist-card__category">
                  {product.category?.name || "FreshCart"}
                </p>
                <Link
                  to={`/products/${id}`}
                  className="wishlist-card__title"
                >
                  {product.title}
                </Link>
                <p className="wishlist-card__price">{product.price} EGP</p>

                <div className="wishlist-card__actions">
                  <button
                    type="button"
                    className="wishlist-card__add"
                    onClick={() => handleMoveToCart(id)}
                    disabled={loading}
                  >
                    Add to Cart
                  </button>
                  <button
                    type="button"
                    className="wishlist-card__remove"
                    onClick={() => removeFromWishlist(id)}
                    disabled={loading}
                    aria-label="Remove from wishlist"
                    title="Remove from wishlist"
                  >
                    ✕
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}