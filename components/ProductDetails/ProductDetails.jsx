import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { getProductById, getProducts } from "../../services/catalogApi";
import useCart from "../../hooks/useCart";
import useWishlist from "../../hooks/useWishlist";
import ProductCard from "../ProductCard/ProductCard";
import Loader from "../Loader/Loader";
import "./ProductDetails.css";

export default function ProductDetails() {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [related, setRelated] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeImage, setActiveImage] = useState(0);
  const [qty, setQty] = useState(1);
  const [adding, setAdding] = useState(false);

  const { addToCart } = useCart();
  const { isInWishlist, toggleWishlist } = useWishlist();

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        setLoading(true);
        setError(null);
        setActiveImage(0);
        setQty(1);
        const res = await getProductById(id);
        if (cancelled) return;
        const p = res.data;
        setProduct(p);

        // Fetch related products (same category, exclude current)
        if (p?.category?._id) {
          const rel = await getProducts({
            category: p.category._id,
            limit: 4,
          });
          if (!cancelled) {
            setRelated(
              (rel.data || []).filter((x) => (x._id || x.id) !== id).slice(0, 4)
            );
          }
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err.response?.data?.message || "Could not load this product."
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, [id]);

  if (loading) return <Loader label="Loading product..." />;
  if (error) return <p className="api-error">{error}</p>;
  if (!product) return null;

  const images =
    product.images && product.images.length
      ? product.images
      : [product.imageCover];
  const price = product.price;
  const oldPrice = product.priceAfterDiscount;
  const hasDiscount = oldPrice && oldPrice > price;
  const inWishlist = isInWishlist(product._id || product.id);

  async function handleAdd() {
    setAdding(true);
    await addToCart(product._id || product.id, qty);
    setAdding(false);
  }

  async function handleWishlist() {
    await toggleWishlist(product._id || product.id);
  }

  return (
    <div className="product-details">
      <nav className="product-details__crumbs">
        <Link to="/">Home</Link>
        <span>/</span>
        <Link to="/products">Products</Link>
        {product.category?.name && (
          <>
            <span>/</span>
            <Link to={`/categories/${product.category._id}`}>
              {product.category.name}
            </Link>
          </>
        )}
      </nav>

      <div className="product-details__grid">
        {/* -------- Gallery -------- */}
        <div className="product-details__gallery">
          <div className="product-details__main-image">
            <img src={images[activeImage]} alt={product.title} />
          </div>
          {images.length > 1 && (
            <div className="product-details__thumbs">
              {images.map((img, i) => (
                <button
                  key={i}
                  type="button"
                  className={`product-details__thumb ${
                    i === activeImage ? "active" : ""
                  }`}
                  onClick={() => setActiveImage(i)}
                >
                  <img src={img} alt={`${product.title} ${i + 1}`} />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* -------- Info -------- */}
        <div className="product-details__info">
          <p className="product-details__brand">
            {product.brand?.name || "FreshCart"}
          </p>
          <h1 className="product-details__title">{product.title}</h1>

          <div className="product-details__rating">
            <span className="product-details__stars">
              {"★".repeat(Math.round(product.ratingsAverage || 0))}
              {"☆".repeat(5 - Math.round(product.ratingsAverage || 0))}
            </span>
            <span className="product-details__rating-num">
              {(product.ratingsAverage || 0).toFixed(1)} —{" "}
              {product.ratingsQuantity || 0} reviews
            </span>
          </div>

          <div className="product-details__prices">
            <span className="product-details__price">{price} EGP</span>
            {hasDiscount && (
              <span className="product-details__old-price">
                {oldPrice} EGP
              </span>
            )}
          </div>

          <p className="product-details__desc">{product.description}</p>

          <div className="product-details__stock">
            {product.quantity > 0 ? (
              <span className="in-stock">
                ✓ In stock ({product.quantity} available)
              </span>
            ) : (
              <span className="out-of-stock">Out of stock</span>
            )}
          </div>

          {/* Qty selector + actions */}
          <div className="product-details__actions">
            <div className="qty-selector">
              <button
                type="button"
                onClick={() => setQty((q) => Math.max(1, q - 1))}
                disabled={qty <= 1}
                aria-label="Decrease quantity"
              >
                −
              </button>
              <span>{qty}</span>
              <button
                type="button"
                onClick={() => setQty((q) => q + 1)}
                aria-label="Increase quantity"
              >
                +
              </button>
            </div>

            <button
              type="button"
              className="btn-primary product-details__add"
              onClick={handleAdd}
              disabled={adding || product.quantity === 0}
            >
              {adding ? "Adding..." : "Add to Cart"}
            </button>

            <button
              type="button"
              className={`product-details__wishlist ${
                inWishlist ? "active" : ""
              }`}
              onClick={handleWishlist}
              aria-label={
                inWishlist ? "Remove from wishlist" : "Add to wishlist"
              }
            >
              {inWishlist ? "❤️" : "🤍"}
            </button>
          </div>
        </div>
      </div>

      {/* -------- Related -------- */}
      {related.length > 0 && (
        <section className="product-details__related">
          <h2>You might also like</h2>
          <div className="products-grid">
            {related.map((p) => (
              <ProductCard key={p._id || p.id} product={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}