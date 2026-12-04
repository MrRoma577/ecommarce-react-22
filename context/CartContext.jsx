import { createContext, useState, useEffect, useCallback, useContext } from "react";
import axiosClient from "../api/axiosClient";
import { UserContext } from "./UserContent";

export const CartContext = createContext();

export default function CartContextProvider({ children }) {
  const { token } = useContext(UserContext);
  const [cart, setCart] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // ---- helpers ----
  const normalize = (data) => data?.data || data || null;

  const handleError = (err) => {
    setError(err.response?.data?.message || "Cart operation failed");
  };

  // ---- READ ----
  const fetchCart = useCallback(async () => {
    if (!token) {
      setCart(null);
      return;
    }
    try {
      setLoading(true);
      setError(null);
      const { data } = await axiosClient.get("/cart");
      setCart(normalize(data));
    } catch (err) {
      handleError(err);
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    fetchCart();
  }, [fetchCart]);

  // ---- ADD ----
  const addToCart = useCallback(
    async (productId, count = 1) => {
      try {
        setLoading(true);
        setError(null);
        const { data } = await axiosClient.post("/cart", {
          productId,
          count,
        });
        setCart(normalize(data));
        return { ok: true };
      } catch (err) {
        handleError(err);
        return { ok: false, message: err.response?.data?.message };
      } finally {
        setLoading(false);
      }
    },
    []
  );

  // ---- UPDATE ----
  const updateCartItem = useCallback(async (productId, count) => {
    try {
      setLoading(true);
      setError(null);
      const { data } = await axiosClient.put(`/cart/${productId}`, {
        count,
      });
      setCart(normalize(data));
      return { ok: true };
    } catch (err) {
      handleError(err);
      return { ok: false, message: err.response?.data?.message };
    } finally {
      setLoading(false);
    }
  }, []);

  // ---- REMOVE ----
  const removeFromCart = useCallback(async (productId) => {
    try {
      setLoading(true);
      setError(null);
      const { data } = await axiosClient.delete(`/cart/${productId}`);
      setCart(normalize(data));
      return { ok: true };
    } catch (err) {
      handleError(err);
      return { ok: false, message: err.response?.data?.message };
    } finally {
      setLoading(false);
    }
  }, []);

  // ---- CLEAR ----
  const clearCart = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const { data } = await axiosClient.delete("/cart");
      setCart(normalize(data));
      return { ok: true };
    } catch (err) {
      handleError(err);
      return { ok: false, message: err.response?.data?.message };
    } finally {
      setLoading(false);
    }
  }, []);

  // ---- derived ----
  const cartItems = cart?.products || [];
  const cartCount = cartItems.reduce((sum, item) => sum + item.count, 0);
  const totalPrice = cart?.totalCartPrice || 0;

  const value = {
    cart,
    cartItems,
    cartCount,
    totalPrice,
    loading,
    error,
    fetchCart,
    addToCart,
    updateCartItem,
    removeFromCart,
    clearCart,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}