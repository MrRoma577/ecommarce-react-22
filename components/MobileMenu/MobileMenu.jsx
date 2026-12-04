import { useEffect, useContext } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { UserContext } from "../../context/UserContent";
import useCart from "../../hooks/useCart";
import useWishlist from "../../hooks/useWishlist";
import "./MobileMenu.css";

export default function MobileMenu({ open, onClose }) {
  const { user, removeToken } = useContext(UserContext);
  const { cartCount } = useCart();
  const { wishlistCount } = useWishlist();
  const navigate = useNavigate();
  const location = useLocation();

  /* ---------- close drawer on route change ---------- */
  useEffect(() => {
    if (open) onClose();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.pathname]);

  /* ---------- lock body scroll while open ---------- */
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  /* ---------- close on Escape ---------- */
  useEffect(() => {
    if (!open) return;
    function onKey(e) {
      if (e.key === "Escape") onClose();
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  function handleLogout() {
    onClose();
    removeToken();
    navigate("/login");
  }

  const initial = user?.name?.trim()?.[0]?.toUpperCase() || "U";

  const links = [
    { to: "/", label: "Home", icon: "🏠" },
    { to: "/products", label: "Products", icon: "🛍️" },
    { to: "/categories", label: "Categories", icon: "🗂️" },
    { to: "/brands", label: "Brands", icon: "🏷️" },
    { to: "/wishlist", label: "Wishlist", icon: "❤️", badge: wishlistCount },
    { to: "/cart", label: "Cart", icon: "🛒", badge: cartCount },
    { to: "/orders", label: "My Orders", icon: "📦" },
    { to: "/change-password", label: "Change Password", icon: "🔒" },
  ];

  return (
    <>
      {/* Backdrop */}
      <div
        className={`mobile-menu__backdrop ${open ? "open" : ""}`}
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Drawer */}
      <aside
        className={`mobile-menu ${open ? "open" : ""}`}
        role="dialog"
        aria-modal="true"
        aria-label="Main menu"
        aria-hidden={!open}
      >
        {/* Close button */}
        <button
          type="button"
          className="mobile-menu__close"
          onClick={onClose}
          aria-label="Close menu"
        >
          ✕
        </button>

        {/* User card */}
        {user ? (
          <div className="mobile-menu__user">
            <div className="mobile-menu__avatar">{initial}</div>
            <div className="mobile-menu__user-info">
              <p className="mobile-menu__user-name">{user.name}</p>
              <p className="mobile-menu__user-email">{user.email}</p>
            </div>
          </div>
        ) : (
          <div className="mobile-menu__user">
            <div className="mobile-menu__avatar">?</div>
            <div className="mobile-menu__user-info">
              <p className="mobile-menu__user-name">Guest</p>
              <p className="mobile-menu__user-email">Not logged in</p>
            </div>
          </div>
        )}

        {/* Nav links */}
        <nav className="mobile-menu__nav">
          {links.map((link) => {
            const isActive = location.pathname === link.to;
            return (
              <Link
                key={link.to}
                to={link.to}
                className={`mobile-menu__link ${
                  isActive ? "mobile-menu__link--active" : ""
                }`}
              >
                <span className="mobile-menu__link-icon">{link.icon}</span>
                <span className="mobile-menu__link-label">{link.label}</span>
                {link.badge > 0 && (
                  <span className="mobile-menu__badge">{link.badge}</span>
                )}
              </Link>
            );
          })}
        </nav>

        {/* Footer */}
        <div className="mobile-menu__footer">
          <button
            type="button"
            className="mobile-menu__logout"
            onClick={handleLogout}
          >
            Logout
          </button>
        </div>
      </aside>
    </>
  );
}