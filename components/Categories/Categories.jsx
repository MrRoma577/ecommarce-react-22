import { useEffect, useState } from "react";
import { getCategories } from "../../services/catalogApi";
import CategoryCard from "../CategoryCard/CategoryCard";
import EmptyState from "../EmptyState/EmptyState";
import Loader from "../Loader/Loader";
import "./Categories.css";

export default function Categories() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        setLoading(true);
        setError(null);
        const res = await getCategories();
        if (!cancelled) setCategories(res.data || []);
      } catch (err) {
        if (!cancelled) {
          setError(
            err.response?.data?.message || "Could not load categories."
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
    <div className="categories-page">
      <header className="categories-page__head">
        <h1>All Categories</h1>
        <p>Browse our fresh selection by category</p>
      </header>

      {loading && <Loader label="Loading categories..." />}
      {error && <p className="api-error">{error}</p>}

      {!loading && !error && categories.length === 0 && (
        <EmptyState
          icon="🗂️"
          title="No categories yet"
          message="Categories will appear here once added."
        />
      )}

      {!loading && !error && categories.length > 0 && (
        <div className="categories-grid">
          {categories.map((c) => (
            <CategoryCard key={c._id || c.id} category={c} />
          ))}
        </div>
      )}
    </div>
  );
}