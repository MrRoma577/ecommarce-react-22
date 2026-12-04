import { useEffect, useState } from "react";
import { getBrands } from "../../services/catalogApi";
import BrandCard from "../BrandCard/BrandCard";
import EmptyState from "../EmptyState/EmptyState";
import Loader from "../Loader/Loader";
import "./Brands.css";

export default function Brands() {
  const [brands, setBrands] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        setLoading(true);
        setError(null);
        const res = await getBrands();
        if (!cancelled) setBrands(res.data || []);
      } catch (err) {
        if (!cancelled) {
          setError(err.response?.data?.message || "Could not load brands.");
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
    <div className="brands-page">
      <header className="brands-page__head">
        <h1>All Brands</h1>
        <p>Shop from trusted brands</p>
      </header>

      {loading && <Loader label="Loading brands..." />}
      {error && <p className="api-error">{error}</p>}

      {!loading && !error && brands.length === 0 && (
        <EmptyState
          icon="🏷️"
          title="No brands yet"
          message="Brands will appear here once added."
        />
      )}

      {!loading && !error && brands.length > 0 && (
        <div className="brands-grid">
          {brands.map((b) => (
            <BrandCard key={b._id || b.id} brand={b} />
          ))}
        </div>
      )}
    </div>
  );
}