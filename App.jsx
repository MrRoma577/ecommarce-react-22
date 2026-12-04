import { Routes, Route } from "react-router-dom";

import AuthLayout from "./layouts/AuthLayout";
import MainLayout from "./layouts/MainLayout";

import Register from "./components/Register/Register";
import Login from "./components/Login/Login";
import ForgotPassword from "./components/ForgotPassword/ForgotPassword";
import ChangePassword from "./components/ChangePassword/ChangePassword";

import Home from "./components/Home/Home";
import Products from "./components/Products/Products";
import ProductDetails from "./components/ProductDetails/ProductDetails";
import Categories from "./components/Categories/Categories";
import CategoryDetails from "./components/CategoryDetails/CategoryDetails";
import Brands from "./components/Brands/Brands";
import BrandDetails from "./components/BrandDetails/BrandDetails";
import Cart from "./components/Cart/Cart";
import Wishlist from "./components/Wishlist/Wishlist";
import Checkout from "./components/Checkout/Checkout";
import Orders from "./components/Orders/Orders";
import OrderSuccess from "./components/OrderSuccess/OrderSuccess";
import NotFound from "./components/NotFound/NotFound";

import ProtectedRoute from "./components/ProtectedRoute/ProtectedRoute";

import "./App.css";

export default function App() {
  return (
    <Routes>
      {/* ---------- Public auth ---------- */}
      <Route element={<AuthLayout />}>
        <Route path="/register" element={<Register />} />
        <Route path="/login" element={<Login />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
      </Route>

      {/* ---------- Protected ---------- */}
      <Route
        element={
          <ProtectedRoute>
            <MainLayout />
          </ProtectedRoute>
        }
      >
        <Route path="/" element={<Home />} />
        <Route path="/change-password" element={<ChangePassword />} />

        {/* Catalog */}
        <Route path="/products" element={<Products />} />
        <Route path="/products/:id" element={<ProductDetails />} />
        <Route path="/categories" element={<Categories />} />
        <Route path="/categories/:id" element={<CategoryDetails />} />
        <Route path="/brands" element={<Brands />} />
        <Route path="/brands/:id" element={<BrandDetails />} />

        {/* Cart + Wishlist */}
        <Route path="/cart" element={<Cart />} />
        <Route path="/wishlist" element={<Wishlist />} />

        {/* Checkout + Orders */}
        <Route path="/checkout" element={<Checkout />} />
        <Route path="/orders" element={<Orders />} />
        <Route path="/order-success" element={<OrderSuccess />} />

        {/* 404 — only inside layout (so navbar still shows) */}
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}