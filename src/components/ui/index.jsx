import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ShoppingBag, Star, Heart } from "lucide-react";
import { formatPrice, getDiscount } from "../../lib/mockData";
import { useAuthStore, useCartStore } from "../../store";
import toast from "react-hot-toast";

// Product Card
export function ProductCard({ product, className = "" }) {
  const [imgIdx, setImgIdx] = useState(0);
  const [wishlist, setWishlist] = useState(false);
  const [adding, setAdding] = useState(false);
  const { user } = useAuthStore();
  const { addItem } = useCartStore();
  const navigate = useNavigate();
  const discount = getDiscount(product.price, product.original_price);

  const handleAddToCart = async (e) => {
    e.preventDefault();
    if (!user) {
      toast.error("Please login to add items to cart");
      return;
    }
    setAdding(true);
    const defaultSize = product.sizes?.[1] || product.sizes?.[0];
    const { error } = await addItem(user.id, product.id, 1, defaultSize);
    if (error) toast.error(typeof error === "string" ? error : "Failed to add to cart");
    else toast.success(`${product.name} added to cart!`);
    setAdding(false);
  };

  const handleBuyNow = async (e) => {
    e.preventDefault();
    if (!user) {
      toast.error("Please login to buy items");
      return;
    }
    const defaultSize = product.sizes?.[1] || product.sizes?.[0];
    const { error } = await addItem(user.id, product.id, 1, defaultSize);
    if (!error) {
      navigate("/checkout");
    } else {
      toast.error(typeof error === "string" ? error : "Failed to proceed to checkout");
    }
  };

  return (
    <Link to={`/product/${product.id}`} className={`card group block ${className}`}>
      <div className="relative overflow-hidden aspect-[3/4] bg-cream-100">
        <img
          src={product.images?.[imgIdx] || product.images?.[0]}
          alt={product.name}
          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
          onMouseEnter={() => product.images?.length > 1 && setImgIdx(1)}
          onMouseLeave={() => setImgIdx(0)}
          loading="lazy"
        />
        {discount > 0 && (
          <span className="absolute top-3 left-3 bg-brand-accent text-white text-xs font-medium px-2 py-1 rounded-full">
            -{discount}%
          </span>
        )}
        <button
          onClick={(e) => { e.preventDefault(); setWishlist(!wishlist); }}
          className="absolute top-3 right-3 w-8 h-8 bg-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-200 hover:scale-110"
        >
          <Heart size={14} className={wishlist ? "fill-red-500 text-red-500" : "text-stone-400"} />
        </button>
        <div className="absolute bottom-0 left-0 right-0 flex translate-y-full group-hover:translate-y-0 transition-transform duration-300">
          <button
            onClick={handleAddToCart}
            disabled={adding}
            className="flex-1 bg-stone-900 text-white text-xs py-3 font-medium flex items-center justify-center gap-1.5 hover:bg-stone-800 transition-colors border-r border-stone-800"
          >
            <ShoppingBag size={14} />
            {adding ? "Adding..." : "Quick Add"}
          </button>
          <button
            onClick={handleBuyNow}
            className="flex-1 bg-brand-accent text-white text-xs py-3 font-medium flex items-center justify-center hover:bg-opacity-90 transition-colors"
          >
            Buy Now
          </button>
        </div>
      </div>
      <div className="p-4">
        <p className="text-xs text-stone-400 capitalize mb-1">{product.category}</p>
        <h3 className="font-medium text-brand text-sm leading-snug mb-2 line-clamp-2">{product.name}</h3>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-brand">{formatPrice(product.price)}</span>
            {product.original_price && (
              <span className="text-xs text-stone-400 line-through">{formatPrice(product.original_price)}</span>
            )}
          </div>
          {product.rating && (
            <div className="flex items-center gap-1 text-xs text-stone-500">
              <Star size={11} className="fill-amber-400 text-amber-400" />
              <span>{product.rating}</span>
            </div>
          )}
        </div>
      </div>
    </Link>
  );
}

// Skeleton Card
export function ProductCardSkeleton() {
  return (
    <div className="card overflow-hidden">
      <div className="skeleton aspect-[3/4]" />
      <div className="p-4 space-y-2">
        <div className="skeleton h-3 w-1/3" />
        <div className="skeleton h-4 w-full" />
        <div className="skeleton h-4 w-2/3" />
        <div className="skeleton h-5 w-1/2 mt-2" />
      </div>
    </div>
  );
}

// Badge
export function Badge({ children, variant = "default" }) {
  const variants = {
    default: "bg-stone-100 text-stone-600",
    accent: "bg-brand-accent/10 text-brand-accent",
    success: "bg-green-50 text-green-700",
    warning: "bg-amber-50 text-amber-700",
    danger: "bg-red-50 text-red-600",
  };
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${variants[variant]}`}>
      {children}
    </span>
  );
}

// Rating Stars
export function RatingStars({ rating, count }) {
  return (
    <div className="flex items-center gap-1.5">
      <div className="flex gap-0.5">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            size={14}
            className={star <= Math.round(rating) ? "fill-amber-400 text-amber-400" : "text-stone-200 fill-stone-200"}
          />
        ))}
      </div>
      <span className="text-sm text-stone-500">{rating} {count && `(${count})`}</span>
    </div>
  );
}

// Empty State
export function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <div className="text-center py-20 px-4">
      <div className="w-16 h-16 bg-cream-100 rounded-full flex items-center justify-center mx-auto mb-4">
        <Icon size={28} className="text-stone-400" />
      </div>
      <h3 className="font-display text-xl font-medium text-brand mb-2">{title}</h3>
      <p className="text-stone-500 text-sm mb-6 max-w-xs mx-auto">{description}</p>
      {action}
    </div>
  );
}

// Loading spinner
export function Spinner({ size = "md" }) {
  const sizes = { sm: "w-4 h-4", md: "w-8 h-8", lg: "w-12 h-12" };
  return (
    <div className={`${sizes[size]} border-2 border-stone-200 border-t-brand-accent rounded-full animate-spin`} />
  );
}

// Page loader
export function PageLoader() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-cream-50">
      <div className="text-center">
        <Spinner size="lg" />
        <p className="mt-4 text-stone-400 text-sm font-body">Loading...</p>
      </div>
    </div>
  );
}
