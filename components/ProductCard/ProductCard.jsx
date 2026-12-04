import { Link } from "react-router-dom";
import useCart from "../../hooks/useCart";
import useWishlist from "../../hooks/useWishlist";
import "./ProductCard.css";

export default function ProductCard({ product }) {
  const { addToCart } = useCart();
  const { isInWishlist, toggleWishlist } = useWishlist();

  const id = product._id || product.id;
  const inWishlist = isInWishlist(id);
  const price = product.price;
  const oldPrice = product.priceAfterDiscount;
  const hasDiscount = oldPrice && oldPrice > price;
  const image =
    product.imageCover ||
    product.images?.[0] ||
    "https://via.placeholder.com/300x300?text=No+Image";

  async function handleAdd(e) {
    e.preventDefault();
    await addToCart(id, 1);
  }

  async function handleWishlist(e) {
    e.preventDefault();
    await toggleWishlist(id);
  }

  return (
    <Link to={`/products/${id}`} className="product-card">
      {/* Image + overlay actions */}
      <div className="product-card__media">
        <img src={image} alt={product.title} loading="lazy" />
        {hasDiscount && (
          <span className="product-card__badge">
            -{Math.round(100 - (price / oldPrice) * 100)}%
          </span>
        )}
        <button
          type="button"
          className={`product-card__wishlist ${
            inWishlist ? "active" : ""
          }`}
          onClick={handleWishlist}
          aria-label={inWishlist ? "Remove from wishlist" : "Add to wishlist"}
          title={inWishlist ? "Remove from wishlist" : "Add to wishlist"}
        >
          {inWishlist ? "❤️" : "🤍"}
        </button>
      </div>

      {/* Body */}
      <div className="product-card__body">
        <p className="product-card__category">
          {product.category?.name || "FreshCart"}
        </p>
        <h3 className="product-card__title">{product.title}</h3>

        <div className="product-card__rating">
          <span className="product-card__stars">
            {"★".repeat(Math.round(product.ratingsAverage || 0))}
            {"☆".repeat(5 - Math.round(product.ratingsAverage || 0))}
          </span>
          <span className="product-card__rating-num">
            {(product.ratingsAverage || 0).toFixed(1)} ({product.ratingsQuantity || 0})
          </span>
        </div>

        <div className="product-card__footer">
          <div className="product-card__prices">
            <span className="product-card__price">{price} EGP</span>
            {hasDiscount && (
              <span className="product-card__old-price">{oldPrice} EGP</span>
            )}
          </div>
          <button
            type="button"
            className="product-card__add"
            onClick={handleAdd}
            aria-label="Add to cart"
            title="Add to cart"
          >
            +
          </button>
        </div>
      </div>
    </Link>
  );
}