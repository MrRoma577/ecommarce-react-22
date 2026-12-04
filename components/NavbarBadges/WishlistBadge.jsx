import { Link } from "react-router-dom";
import useWishlist from "../../hooks/useWishlist";
import "./NavbarBadges.css";

export default function WishlistBadge() {
  const { wishlistCount } = useWishlist();

  return (
    <Link to="/wishlist" className="navbar-badge" aria-label="Wishlist">
      <span className="navbar-badge__icon">❤️</span>
      {wishlistCount > 0 && (
        <span className="navbar-badge__count navbar-badge__count--danger">
          {wishlistCount}
        </span>
      )}
    </Link>
  );
}