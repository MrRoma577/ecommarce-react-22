import { createContext, useState, useEffect, useCallback, useContext } from "react";
import axiosClient from "../api/axiosClient";
import { UserContext } from "./UserContent";

export const WishlistContext = createContext();

export default function WishlistContextProvider({ children }) {
  const { token } = useContext(UserContext);
  const [wishlist, setWishlist] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const normalizeList = (data) => {
    // Routemisr returns { data: [ ...products ] } here
    return data?.data || [];
  };

  const handleError = (err) => {
    setError(err.response?.data?.message || "Wishlist operation failed");
  };

  // ---- READ ----
  const fetchWishlist = useCallback(async () => {
    if (!token) {
      setWishlist([]);
      return;
    }
    try {
      setLoading(true);
      setError(null);
      const { data } = await axiosClient.get("/wishlist");
      setWishlist(normalizeList(data));
    } catch (err) {
      handleError(err);
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    fetchWishlist();
  }, [fetchWishlist]);

  // ---- ADD ----
  const addToWishlist = useCallback(async (productId) => {
    try {
      setLoading(true);
      setError(null);
      const { data } = await axiosClient.post("/wishlist", { productId });
      // API returns the FULL updated list
      setWishlist(normalizeList(data));
      return { ok: true };
    } catch (err) {
      handleError(err);
      return { ok: false, message: err.response?.data?.message };
    } finally {
      setLoading(false);
    }
  }, []);

  // ---- REMOVE ----
  const removeFromWishlist = useCallback(async (productId) => {
    try {
      setLoading(true);
      setError(null);
      const { data } = await axiosClient.delete(`/wishlist/${productId}`);
      setWishlist(normalizeList(data));
      return { ok: true };
    } catch (err) {
      handleError(err);
      return { ok: false, message: err.response?.data?.message };
    } finally {
      setLoading(false);
    }
  }, []);

  // ---- helper for cards ----
  const isInWishlist = useCallback(
    (productId) => wishlist.some((p) => (p._id || p.id) === productId),
    [wishlist]
  );

  const toggleWishlist = useCallback(
    async (productId) => {
      if (isInWishlist(productId)) {
        return removeFromWishlist(productId);
      }
      return addToWishlist(productId);
    },
    [isInWishlist, addToWishlist, removeFromWishlist]
  );

  const wishlistCount = wishlist.length;

  const value = {
    wishlist,
    wishlistCount,
    loading,
    error,
    fetchWishlist,
    addToWishlist,
    removeFromWishlist,
    isInWishlist,
    toggleWishlist,
  };

  return (
    <WishlistContext.Provider value={value}>
      {children}
    </WishlistContext.Provider>
  );
}