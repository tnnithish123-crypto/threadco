import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { ShoppingBag, Heart, Star, ChevronRight, Minus, Plus, Check, ArrowLeft } from "lucide-react";
import { formatPrice, getDiscount } from "../lib/mockData";
import { getProduct, getProducts } from "../lib/supabase";
import { RatingStars, ProductCard, Spinner } from "../components/ui";
import { useAuthStore, useCartStore } from "../store";
import Layout from "../components/layout/Layout";
import toast from "react-hot-toast";

const MOCK_REVIEWS = [
  { id: 1, user_name: "Divya R.", rating: 5, comment: "Absolutely love this! The fabric quality is amazing and the fit is perfect.", created_at: "2025-03-10" },
  { id: 2, user_name: "Vikram P.", rating: 4, comment: "Great product, delivered on time. Slightly different shade than the photo but still beautiful.", created_at: "2025-03-05" },
  { id: 3, user_name: "Meera J.", rating: 5, comment: "Bought this for a wedding event and got so many compliments!", created_at: "2025-02-28" },
];

export default function ProductPage() {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedImg, setSelectedImg] = useState(0);
  const [selectedSize, setSelectedSize] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [adding, setAdding] = useState(false);
  const [wishlist, setWishlist] = useState(false);
  const [sizeError, setSizeError] = useState(false);
  const [relatedProducts, setRelatedProducts] = useState([]);
  const [reviewText, setReviewText] = useState("");
  const [reviewRating, setReviewRating] = useState(5);
  const { user } = useAuthStore();
  const { addItem } = useCartStore();

  useEffect(() => {
    const fetchProductData = async () => {
      setLoading(true);
      const { data } = await getProduct(id);
      if (data) {
        setProduct(data);
        const { data: relatedData } = await getProducts({ category: data.category });
        if (relatedData) setRelatedProducts(relatedData.filter(p => p.id !== id).slice(0, 4));
      } else {
        setProduct(null);
      }
      setLoading(false);
    };
    fetchProductData();
  }, [id]);

  const handleAddToCart = async () => {
    if (!selectedSize) { setSizeError(true); return; }
    if (!user) { toast.error("Please login to add items to cart"); return; }
    setAdding(true);
    const { error } = await addItem(user.id, product.id, quantity, selectedSize);
    if (error) toast.error(typeof error === "string" ? error : "Failed to add to cart");
    else toast.success(`${product.name} added to cart!`);
    setAdding(false);
  };

  const discount = product ? getDiscount(product.price, product.original_price) : 0;

  if (loading) return (
    <Layout><div className="flex justify-center items-center min-h-96"><Spinner size="lg" /></div></Layout>
  );
  if (!product) return (
    <Layout>
      <div className="text-center py-20">
        <p className="font-display text-2xl text-stone-400">Product not found</p>
        <Link to="/shop" className="btn-primary mt-6 inline-flex items-center gap-2">
          <ArrowLeft size={16} /> Back to Shop
        </Link>
      </div>
    </Layout>
  );

  return (
    <Layout>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-2 text-sm text-stone-400 mb-8">
          <Link to="/" className="hover:text-brand transition-colors">Home</Link>
          <ChevronRight size={14} />
          <Link to="/shop" className="hover:text-brand transition-colors">Shop</Link>
          <ChevronRight size={14} />
          <Link to={`/shop?category=${product.category}`} className="capitalize hover:text-brand transition-colors">{product.category}</Link>
          <ChevronRight size={14} />
          <span className="text-brand line-clamp-1">{product.name}</span>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          {/* Images */}
          <div className="space-y-3">
            <div className="aspect-[3/4] rounded-2xl overflow-hidden bg-cream-100">
              <img
                src={product.images[selectedImg]}
                alt={product.name}
                className="w-full h-full object-cover transition-opacity duration-300"
              />
            </div>
            {product.images.length > 1 && (
              <div className="flex gap-3">
                {product.images.map((img, i) => (
                  <button
                    key={i}
                    onClick={() => setSelectedImg(i)}
                    className={`w-20 h-24 rounded-xl overflow-hidden border-2 transition-all ${
                      selectedImg === i ? "border-brand" : "border-transparent"
                    }`}
                  >
                    <img src={img} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Details */}
          <div className="space-y-6">
            <div>
              <p className="text-xs tracking-widest uppercase text-brand-accent font-mono mb-2 capitalize">{product.category}</p>
              <h1 className="font-display text-3xl md:text-4xl font-medium text-brand">{product.name}</h1>
              <div className="flex items-center gap-4 mt-3">
                <RatingStars rating={product.rating} count={product.reviews_count} />
              </div>
            </div>

            <div className="flex items-center gap-4">
              <span className="font-display text-3xl font-semibold text-brand">{formatPrice(product.price)}</span>
              {product.original_price && (
                <>
                  <span className="text-stone-400 text-lg line-through">{formatPrice(product.original_price)}</span>
                  <span className="bg-green-50 text-green-700 text-sm font-medium px-2.5 py-1 rounded-full">
                    {discount}% off
                  </span>
                </>
              )}
            </div>

            <p className="text-stone-600 text-sm leading-relaxed">{product.description}</p>

            {/* Size Selection */}
            <div>
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-medium text-sm text-brand">Select Size</h3>
                {sizeError && <span className="text-xs text-red-400">Please select a size</span>}
              </div>
              <div className="flex flex-wrap gap-2">
                {product.sizes.map(size => (
                  <button
                    key={size}
                    onClick={() => { setSelectedSize(size); setSizeError(false); }}
                    className={`min-w-[44px] h-11 px-3 rounded-xl border text-sm font-medium transition-all ${
                      selectedSize === size
                        ? "border-brand bg-brand text-white shadow-md"
                        : "border-stone-200 text-stone-600 hover:border-brand-accent"
                    }`}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>

            {/* Quantity */}
            <div>
              <h3 className="font-medium text-sm text-brand mb-3">Quantity</h3>
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-3 bg-cream-100 rounded-full px-4 py-2.5">
                  <button
                    onClick={() => setQuantity(q => Math.max(1, q - 1))}
                    className="w-5 h-5 flex items-center justify-center hover:text-brand-accent transition-colors"
                  >
                    <Minus size={14} />
                  </button>
                  <span className="w-6 text-center font-medium">{quantity}</span>
                  <button
                    onClick={() => setQuantity(q => Math.min(10, q + 1))}
                    className="w-5 h-5 flex items-center justify-center hover:text-brand-accent transition-colors"
                  >
                    <Plus size={14} />
                  </button>
                </div>
                <span className="text-xs text-stone-400">{product.stock} in stock</span>
              </div>
            </div>

            {/* Actions */}
            <div className="flex gap-3">
              <button
                onClick={handleAddToCart}
                disabled={adding}
                className="btn-primary flex-1 flex items-center justify-center gap-2"
              >
                {adding ? <><Spinner size="sm" /> Adding...</> : <><ShoppingBag size={16} /> Add to Cart</>}
              </button>
              <button
                onClick={() => setWishlist(!wishlist)}
                className={`p-3 rounded-full border-2 transition-all ${
                  wishlist ? "border-red-300 bg-red-50 text-red-400" : "border-stone-200 text-stone-400 hover:border-stone-300"
                }`}
              >
                <Heart size={20} className={wishlist ? "fill-red-400" : ""} />
              </button>
            </div>

            {/* Tags */}
            {product.tags && (
              <div className="flex flex-wrap gap-2">
                {product.tags.map(tag => (
                  <span key={tag} className="text-xs bg-cream-100 text-stone-500 px-3 py-1 rounded-full capitalize">
                    {tag}
                  </span>
                ))}
              </div>
            )}

            {/* Delivery info */}
            <div className="bg-cream-100 rounded-2xl p-4 space-y-2">
              {[
                { icon: Check, text: "Free delivery on orders above ₹999" },
                { icon: Check, text: "Easy 7-day returns & exchanges" },
                { icon: Check, text: "Secure payment via Razorpay" },
              ].map((item, i) => (
                <div key={i} className="flex items-center gap-2 text-xs text-stone-600">
                  <item.icon size={13} className="text-green-500 shrink-0" />
                  <span>{item.text}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Reviews */}
        <section className="mt-20">
          <h2 className="section-title mb-8">Customer Reviews</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
            {MOCK_REVIEWS.map(review => (
              <div key={review.id} className="card p-5">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <p className="font-medium text-sm text-brand">{review.user_name}</p>
                    <p className="text-xs text-stone-400">{new Date(review.created_at).toLocaleDateString("en-IN")}</p>
                  </div>
                  <div className="flex gap-0.5">
                    {Array(review.rating).fill(0).map((_, i) => (
                      <Star key={i} size={12} className="fill-amber-400 text-amber-400" />
                    ))}
                  </div>
                </div>
                <p className="text-stone-600 text-sm leading-relaxed">{review.comment}</p>
              </div>
            ))}
          </div>

          {user && (
            <div className="card p-6 max-w-xl">
              <h3 className="font-display text-lg font-medium mb-4">Write a Review</h3>
              <div className="flex gap-1 mb-4">
                {[1, 2, 3, 4, 5].map(s => (
                  <button key={s} onClick={() => setReviewRating(s)}>
                    <Star size={20} className={s <= reviewRating ? "fill-amber-400 text-amber-400" : "text-stone-200 fill-stone-200"} />
                  </button>
                ))}
              </div>
              <textarea
                value={reviewText}
                onChange={e => setReviewText(e.target.value)}
                placeholder="Share your experience with this product..."
                rows={3}
                className="input-field resize-none mb-3"
              />
              <button
                onClick={() => { if (reviewText) { toast.success("Review submitted!"); setReviewText(""); }}}
                className="btn-primary text-sm"
              >
                Submit Review
              </button>
            </div>
          )}
        </section>

        {/* Related */}
        {relatedProducts.length > 0 && (
          <section className="mt-20">
            <h2 className="section-title mb-8">You May Also Like</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
              {relatedProducts.map(p => <ProductCard key={p.id} product={p} />)}
            </div>
          </section>
        )}
      </div>
    </Layout>
  );
}
