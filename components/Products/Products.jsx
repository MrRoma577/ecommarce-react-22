import { useEffect, useState, useCallback } from "react";
import { useSearchParams } from "react-router-dom";
import { getProducts } from "../../services/catalogApi";
import ProductCard from "../ProductCard/ProductCard";
import Pagination from "../Pagination/Pagination";
import EmptyState from "../EmptyState/EmptyState";
import Loader from "../Loader/Loader";
import "./Products.css";

const PAGE_SIZE = 12;

export default function Products() {
  const [searchParams, setSearchParams] = useSearchParams();
  const page = parseInt(searchParams.get("page") || "1", 10);
  const keyword = searchParams.get("keyword") || "";

  const [search, setSearch] = useState(keyword);
  const [products, setProducts] = useState([]);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchProducts = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await getProducts({
        page,
        limit: PAGE_SIZE,
        keyword: keyword || undefined,
      });
      setProducts(res.data || []);
      const total = res.results || 0;
      setTotalPages(Math.max(1, Math.ceil(total / PAGE_SIZE)));
    } catch (err) {
      setError(
        err.response?.data?.message || "Could not load products."
      );
    } finally {
      setLoading(false);
    }
  }, [page, keyword]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  function handleSearchSubmit(e) {
    e.preventDefault();
    const next = new URLSearchParams();
    if (search.trim()) next.set("keyword", search.trim());
    next.set("page", "1");
    setSearchParams(next);
  }

  function handlePageChange(nextPage) {
    const next = new URLSearchParams(searchParams);
    next.set("page", String(nextPage));
    setSearchParams(next);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  return (
    <div className="products-page">
      <header className="products-page__head">
        <h1>All Products</h1>
        <form className="products-page__search" onSubmit={handleSearchSubmit}>
          <input
            type="search"
            placeholder="Search products..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <button type="submit">Search</button>
        </form>
      </header>

      {loading && <Loader label="Loading products..." />}
      {error && <p className="api-error">{error}</p>}

      {!loading && !error && products.length === 0 && (
        <EmptyState
          icon="🔍"
          title="No products found"
          message={
            keyword
              ? `No products match "${keyword}". Try a different search.`
              : "There are no products yet."
          }
        />
      )}

      {!loading && !error && products.length > 0 && (
        <>
          <div className="products-grid">
            {products.map((p) => (
              <ProductCard key={p._id || p.id} product={p} />
            ))}
          </div>
          <Pagination
            currentPage={page}
            totalPages={totalPages}
            onChange={handlePageChange}
          />
        </>
      )}
    </div>
  );
}