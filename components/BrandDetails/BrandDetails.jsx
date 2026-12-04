import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { getBrandById, getProducts } from "../../services/catalogApi";
import ProductCard from "../ProductCard/ProductCard";
import EmptyState from "../EmptyState/EmptyState";
import Loader from "../Loader/Loader";
import "./BrandDetails.css";

export default function BrandDetails() {
  const { id } = useParams();
  const [brand, setBrand] = useState(null);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        setLoading(true);
        setError(null);
        const [brandRes, prodRes] = await Promise.all([
          getBrandById(id),
          getProducts({ brand: id, limit: 40 }),
        ]);
        if (cancelled) return;
        setBrand(brandRes.data);
        setProducts(prodRes.data || []);
      } catch (err) {
        if (!cancelled) {
          setError(
            err.response?.data?.message || "Could not load this brand."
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

  if (loading) return <Loader label="Loading brand..." />;
  if (error) return <p className="api-error">{error}</p>;
  if (!brand) return null;

  return (
    <div className="brand-details">
      <nav className="brand-details__crumbs">
        <Link to="/">Home</Link>
        <span>/</span>
        <Link to="/brands">Brands</Link>
        <span>/</span>
        <span>{brand.name}</span>
      </nav>

      <header className="brand-details__head">
        <img
          src={brand.image}
          alt={brand.name}
          className="brand-details__logo"
        />
        <div>
          <h1>{brand.name}</h1>
          <p>{products.length} products from this brand</p>
        </div>
      </header>

      {products.length === 0 ? (
        <EmptyState
          icon="📦"
          title="No products from this brand yet"
          message="Check back later or browse other brands."
          action={
            <Link to="/brands" className="btn-primary">
              Browse Brands
            </Link>
          }
        />
      ) : (
        <div className="products-grid">
          {products.map((p) => (
            <ProductCard key={p._id || p.id} product={p} />
          ))}
        </div>
      )}
    </div>
  );
}