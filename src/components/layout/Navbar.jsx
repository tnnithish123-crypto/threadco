import { useState, useEffect } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { ShoppingBag, User, Search, Menu, X, ChevronDown } from "lucide-react";
import { useAuthStore, useCartStore, useUIStore } from "../../store";
import CartDrawer from "../cart/CartDrawer";

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const { user, isAdmin } = useAuthStore();
  const { getCount } = useCartStore();
  const { mobileMenuOpen, toggleMobileMenu, setMobileMenuOpen, toggleCart } = useUIStore();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname]);

  const cartCount = getCount();

  const navLinks = [
    { label: "Home", href: "/" },
    { label: "Shop", href: "/shop" },
    { label: "Men", href: "/shop?category=men" },
    { label: "Women", href: "/shop?category=women" },
    { label: "Kids", href: "/shop?category=kids" },
  ];

  return (
    <>
      <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled ? "bg-white/95 backdrop-blur-sm shadow-sm" : "bg-white"
      }`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <Link to="/" className="flex items-center gap-2">
              <span className="font-display text-2xl font-semibold text-brand tracking-tight">
                Thread<span className="text-brand-accent">Co</span>
              </span>
            </Link>

            {/* Desktop Nav */}
            <div className="hidden md:flex items-center gap-8">
              {navLinks.map((link) => (
                <Link key={link.label} to={link.href} className={`nav-link ${
                  location.pathname === link.href ? "text-brand font-semibold" : ""
                }`}>
                  {link.label}
                </Link>
              ))}
              {isAdmin && (
                <Link to="/admin" className="nav-link text-brand-accent font-semibold">
                  Admin
                </Link>
              )}
            </div>

            {/* Actions */}
            <div className="flex items-center gap-3">
              <Link to="/shop" className="p-2 rounded-full hover:bg-cream-100 transition-colors">
                <Search size={18} className="text-stone-600" />
              </Link>

              <button
                onClick={() => navigate(user ? "/profile" : "/login")}
                className="p-2 rounded-full hover:bg-cream-100 transition-colors"
              >
                <User size={18} className="text-stone-600" />
              </button>

              <button
                onClick={toggleCart}
                className="p-2 rounded-full hover:bg-cream-100 transition-colors relative"
              >
                <ShoppingBag size={18} className="text-stone-600" />
                {cartCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-brand-accent text-white text-xs rounded-full flex items-center justify-center font-medium leading-none">
                    {cartCount > 9 ? "9+" : cartCount}
                  </span>
                )}
              </button>

              <button
                onClick={toggleMobileMenu}
                className="md:hidden p-2 rounded-full hover:bg-cream-100 transition-colors"
              >
                {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden bg-white border-t border-stone-100 animate-fade-in">
            <div className="px-4 py-4 space-y-1">
              {navLinks.map((link) => (
                <Link
                  key={link.label}
                  to={link.href}
                  className="block py-2.5 px-3 rounded-lg text-stone-700 font-medium hover:bg-cream-100 transition-colors"
                >
                  {link.label}
                </Link>
              ))}
              {isAdmin && (
                <Link to="/admin" className="block py-2.5 px-3 rounded-lg text-brand-accent font-semibold">
                  Admin Panel
                </Link>
              )}
              {!user && (
                <div className="pt-2 flex gap-2">
                  <Link to="/login" className="flex-1 text-center btn-outline text-sm py-2">
                    Login
                  </Link>
                  <Link to="/signup" className="flex-1 text-center btn-primary text-sm py-2">
                    Sign Up
                  </Link>
                </div>
              )}
            </div>
          </div>
        )}
      </nav>

      <CartDrawer />
    </>
  );
}
