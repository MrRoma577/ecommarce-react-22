import { useContext, useState, useEffect, useRef } from "react";
import { Outlet, Link, useNavigate } from "react-router-dom";
import { UserContext } from "../context/UserContent";
import CartBadge from "../components/NavbarBadges/CartBadge";
import WishlistBadge from "../components/NavbarBadges/WishlistBadge";
import MobileMenu from "../components/MobileMenu/MobileMenu";
import "./MainLayout.css";

export default function MainLayout() {
  const { user, removeToken } = useContext(UserContext);
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    function onClickOutside(e) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", onClickOutside);
    return () => document.removeEventListener("mousedown", onClickOutside);
  }, []);

  function handleLogout() {
    setOpen(false);
    removeToken();
    navigate("/login");
  }

  const initial = user?.name?.trim()?.[0]?.toUpperCase() || "U";

  return (
    <div className="main-layout">
      <header className="main-layout__header">
        {/* Hamburger — visible only < 600px via CSS */}
        <button
          type="button"
          className="main-layout__hamburger"
          onClick={() => setMenuOpen(true)}
          aria-label="Open menu"
        >
          <span />
          <span />
          <span />
        </button>

        <Link to="/" className="main-layout__brand">
          FreshCart
        </Link>

        {/* Desktop + tablet nav */}
        <nav className="main-layout__nav">
          <Link to="/orders" className="main-layout__link">
            My Orders
          </Link>
          <Link to="/change-password" className="main-layout__link">
            Change Password
          </Link>

          <WishlistBadge />
          <CartBadge />

          <div className="user-menu" ref={dropdownRef}>
            <button
              type="button"
              className="user-menu__trigger"
              onClick={() => setOpen((v) => !v)}
              aria-haspopup="menu"
              aria-expanded={open}
            >
              <span className="user-menu__avatar">{initial}</span>
              <span className="user-menu__name">
                {user?.name || "My Account"}
              </span>
              <span className={`user-menu__caret ${open ? "open" : ""}`}>
                ▾
              </span>
            </button>

            {open && (
              <div className="user-menu__dropdown" role="menu">
                <div className="user-menu__header">
                  <div className="user-menu__avatar user-menu__avatar--lg">
                    {initial}
                  </div>
                  <div className="user-menu__info">
                    <p className="user-menu__info-name">{user?.name}</p>
                    <p className="user-menu__info-email">{user?.email}</p>
                  </div>
                </div>

                <ul className="user-menu__list">
                  <li>
                    <span className="user-menu__label">Phone</span>
                    <span className="user-menu__value">
                      {user?.phone || "—"}
                    </span>
                  </li>
                  <li>
                    <span className="user-menu__label">Role</span>
                    <span className="user-menu__value">
                      {user?.role || "user"}
                    </span>
                  </li>
                  {user?.createdAt && (
                    <li>
                      <span className="user-menu__label">Joined</span>
                      <span className="user-menu__value">
                        {new Date(user.createdAt).toLocaleDateString()}
                      </span>
                    </li>
                  )}
                </ul>

                <div className="user-menu__actions">
                  <Link
                    to="/orders"
                    className="user-menu__action"
                    onClick={() => setOpen(false)}
                  >
                    My Orders
                  </Link>
                  <Link
                    to="/change-password"
                    className="user-menu__action"
                    onClick={() => setOpen(false)}
                  >
                    Change Password
                  </Link>
                  <button
                    type="button"
                    className="user-menu__action user-menu__action--danger"
                    onClick={handleLogout}
                  >
                    Logout
                  </button>
                </div>
              </div>
            )}
          </div>
        </nav>

        {/* Mobile right-side actions — visible only < 600px via CSS */}
        <div className="main-layout__mobile-actions">
          <WishlistBadge />
          <CartBadge />
          <Link
            to="/orders"
            className="main-layout__avatar-only"
            aria-label="My account"
          >
            {initial}
          </Link>
        </div>
      </header>

      <main className="main-layout__main">
        <Outlet />
      </main>

      <MobileMenu open={menuOpen} onClose={() => setMenuOpen(false)} />
    </div>
  );
}