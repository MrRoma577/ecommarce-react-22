import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  getProducts,
  getCategories,
  getBrands,
} from "../../services/catalogApi";
import ProductCard from "../ProductCard/ProductCard";
import CategoryCard from "../CategoryCard/CategoryCard";
import BrandCard from "../BrandCard/BrandCard";
import Loader from "../Loader/Loader";
import "./Home.css";

export default function Home() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [brands, setBrands] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        setLoading(true);
        setError(null);
        const [productsRes, categoriesRes, brandsRes] = await Promise.all([
          getProducts({ limit: 8, sort: "-ratingsAverage" }),
          getCategories(),
          getBrands(),
        ]);
        if (cancelled) return;
        setProducts(productsRes.data || []);
        setCategories(categoriesRes.data || []);
        setBrands(brandsRes.data || []);
      } catch (err) {
        if (!cancelled) {
          setError(
            err.response?.data?.message ||
              "Could not load the homepage. Please try again."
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
  }, []);

  return (
    <div className="home">
      {/* ============ HERO ============ */}
      <section className="home__hero">
        <div className="home__hero-content">
          <span className="home__hero-eyebrow">Fresh groceries, delivered</span>
          <h1 className="home__hero-title">
            Shop smarter with <span>FreshCart</span>
          </h1>
          <p className="home__hero-subtitle">
            Fresh produce, pantry staples, and everyday essentials — delivered
            to your door in hours.
          </p>
          <div className="home__hero-actions">
            <Link to="/products" className="btn-primary">
              Shop Now
            </Link>
            <Link to="/categories" className="btn-outline">
              Browse Categories
            </Link>
          </div>
        </div>
        <div className="home__hero-art" aria-hidden="true">
          🥦🍎🥕🍞
        </div>
      </section>

      {loading && <Loader label="Loading FreshCart..." />}
      {error && <p className="api-error home__error">{error}</p>}

      {!loading && !error && (
        <>
          {/* ============ CATEGORIES ============ */}
          <section className="home__section">
            <header className="home__section-head">
              <h2>Shop by Category</h2>
              <Link to="/categories" className="home__see-all">
                See all →
              </Link>
            </header>
            <div className="categories-row">
              {categories.slice(0, 12).map((c) => (
                <CategoryCard key={c._id || c.id} category={c} />
              ))}
            </div>
          </section>

          {/* ============ FEATURED PRODUCTS ============ */}
          <section className="home__section">
            <header className="home__section-head">
              <h2>Top Rated Products</h2>
              <Link to="/products" className="home__see-all">
                See all →
              </Link>
            </header>
            <div className="products-grid">
              {products.map((p) => (
                <ProductCard key={p._id || p.id} product={p} />
              ))}
            </div>
          </section>

          {/* ============ PROMO BANNERS ============ */}
          <section className="home__promos">
            <div className="home__promo home__promo--green">
              <h3>Free delivery over 500 EGP</h3>
              <p>Stock up on essentials and we'll deliver for free.</p>
              <Link to="/products" className="btn-primary btn-primary--light">
                Start Shopping
              </Link>
            </div>
            <div className="home__promo home__promo--amber">
              <h3>New arrivals every week</h3>
              <p>Fresh picks from your favorite brands, just landed.</p>
              <Link to="/products" className="btn-primary btn-primary--light">
                Explore New
              </Link>
            </div>
          </section>

          {/* ============ BRANDS ============ */}
          <section className="home__section">
            <header className="home__section-head">
              <h2>Trusted Brands</h2>
              <Link to="/brands" className="home__see-all">
                See all →
              </Link>
            </header>
            <div className="brands-row">
              {brands.slice(0, 10).map((b) => (
                <BrandCard key={b._id || b.id} brand={b} />
              ))}
            </div>
          </section>
        </>
      )}
    </div>
  );
}