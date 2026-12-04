import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { getCategoryById, getProducts } from "../../services/catalogApi";
import ProductCard from "../ProductCard/ProductCard";
import EmptyState from "../EmptyState/EmptyState";
import Loader from "../Loader/Loader";
import "./CategoryDetails.css";

export default function CategoryDetails() {
  const { id } = useParams();
  const [category, setCategory] = useState(null);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        setLoading(true);
        setError(null);
        const [catRes, prodRes] = await Promise.all([
          getCategoryById(id),
          getProducts({ category: id, limit: 40 }),
        ]);
        if (cancelled) return;
        setCategory(catRes.data);
        setProducts(prodRes.data || []);
      } catch (err) {
        if (!cancelled) {
          setError(
            err.response?.data?.message || "Could not load this category."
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

  if (loading) return <Loader label="Loading category..." />;
  if (error) return <p className="api-error">{error}</p>;
  if (!category) return null;

  return (
    <div className="category-details">
      <nav className="category-details__crumbs">
        <Link to="/">Home</Link>
        <span>/</span>
        <Link to="/categories">Categories</Link>
        <span>/</span>
        <span>{category.name}</span>
      </nav>

      <header className="category-details__head">
        {category.image && (
          <img
            src={category.image}
            alt={category.name}
            className="category-details__image"
          />
        )}
        <div>
          <h1>{category.name}</h1>
          <p>{products.length} products in this category</p>
        </div>
      </header>

      {products.length === 0 ? (
        <EmptyState
          icon="📦"
          title="No products in this category"
          message="Check back later or browse other categories."
          action={
            <Link to="/categories" className="btn-primary">
              Browse Categories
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