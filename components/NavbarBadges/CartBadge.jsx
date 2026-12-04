import { Link } from "react-router-dom";
import useCart from "../../hooks/useCart";
import "./NavbarBadges.css";

export default function CartBadge() {
  const { cartCount } = useCart();

  return (
    <Link to="/cart" className="navbar-badge" aria-label="Cart">
      <span className="navbar-badge__icon">🛒</span>
      {cartCount > 0 && (
        <span className="navbar-badge__count">{cartCount}</span>
      )}
    </Link>
  );
}