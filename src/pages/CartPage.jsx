import { useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ShoppingBag, Minus, Plus, Trash2, ArrowRight, Tag } from "lucide-react";
import { useCartStore, useAuthStore } from "../store";
import { formatPrice } from "../lib/mockData";
import { EmptyState, Spinner } from "../components/ui";
import Layout from "../components/layout/Layout";
import toast from "react-hot-toast";

export default function CartPage() {
  const { items, loading, fetchCart, updateItem, removeItem, getTotal } = useCartStore();
  const { user } = useAuthStore();
  const navigate = useNavigate();

  useEffect(() => {
    if (user) fetchCart(user.id);
  }, [user]);

  const handleUpdate = async (cartId, quantity) => {
    if (quantity < 1) return;
    const { error } = await updateItem(cartId, quantity, user?.id);
    if (error) toast.error("Failed to update quantity");
  };

  const handleRemove = async (cartId) => {
    const { error } = await removeItem(cartId, user?.id);
    if (error) toast.error("Failed to remove item");
    else toast.success("Item removed from cart");
  };

  const subtotal = getTotal();
  const shipping = subtotal >= 999 ? 0 : 99;
  const total = subtotal + shipping;

  if (!user) return (
    <Layout>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-20 text-center">
        <ShoppingBag size={48} className="text-stone-200 mx-auto mb-4" />
        <h2 className="font-display text-2xl font-medium mb-2">Please Login</h2>
        <p className="text-stone-500 text-sm mb-6">Login to view your cart and checkout</p>
        <Link to="/login" className="btn-primary">Login to Continue</Link>
      </div>
    </Layout>
  );

  return (
    <Layout>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
        <h1 className="font-display text-3xl font-medium mb-8">Shopping Cart</h1>

        {loading ? (
          <div className="flex justify-center py-20"><Spinner size="lg" /></div>
        ) : items.length === 0 ? (
          <EmptyState
            icon={ShoppingBag}
            title="Your cart is empty"
            description="Add some products to your cart and they'll show up here."
            action={<Link to="/shop" className="btn-primary inline-flex items-center gap-2">Start Shopping <ArrowRight size={16} /></Link>}
          />
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
            {/* Items */}
            <div className="lg:col-span-2 space-y-4">
              {items.map((item) => (
                <div key={item.id} className="card p-4 flex gap-4">
                  <Link to={`/product/${item.product_id}`} className="w-24 h-28 rounded-xl overflow-hidden bg-cream-100 shrink-0">
                    <img src={item.products?.images?.[0]} alt={item.products?.name} className="w-full h-full object-cover" />
                  </Link>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <Link to={`/product/${item.product_id}`} className="font-medium text-brand hover:text-brand-accent transition-colors text-sm">
                          {item.products?.name}
                        </Link>
                        <p className="text-xs text-stone-400 mt-0.5 capitalize">{item.products?.category}</p>
                        {item.size && <p className="text-xs text-stone-400">Size: <span className="font-medium">{item.size}</span></p>}
                      </div>
                      <button onClick={() => handleRemove(item.id)} className="text-stone-300 hover:text-red-400 transition-colors shrink-0 mt-0.5">
                        <Trash2 size={16} />
                      </button>
                    </div>
                    <div className="flex items-center justify-between mt-3">
                      <div className="flex items-center gap-2 bg-cream-100 rounded-full px-3 py-1.5">
                        <button
                          onClick={() => item.quantity > 1 ? handleUpdate(item.id, item.quantity - 1) : handleRemove(item.id)}
                          className="hover:text-brand-accent transition-colors"
                        >
                          <Minus size={13} />
                        </button>
                        <span className="w-5 text-center text-sm font-medium">{item.quantity}</span>
                        <button onClick={() => handleUpdate(item.id, item.quantity + 1)} className="hover:text-brand-accent transition-colors">
                          <Plus size={13} />
                        </button>
                      </div>
                      <div className="text-right">
                        <p className="font-semibold text-brand">{formatPrice((item.products?.price || 0) * item.quantity)}</p>
                        {item.quantity > 1 && <p className="text-xs text-stone-400">{formatPrice(item.products?.price)} each</p>}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Summary */}
            <div className="space-y-4">
              {/* Coupon */}
              <div className="card p-5">
                <h3 className="font-medium text-sm mb-3 flex items-center gap-2"><Tag size={15} /> Apply Coupon</h3>
                <div className="flex gap-2">
                  <input type="text" placeholder="Enter coupon code" className="input-field text-sm flex-1" />
                  <button className="btn-outline text-sm px-4 py-3 whitespace-nowrap">Apply</button>
                </div>
                <p className="text-xs text-stone-400 mt-2">Try: SUMMER40</p>
              </div>

              {/* Order Summary */}
              <div className="card p-5">
                <h3 className="font-display text-lg font-medium mb-4">Order Summary</h3>
                <div className="space-y-3 text-sm">
                  <div className="flex justify-between text-stone-600">
                    <span>Subtotal ({items.reduce((s, i) => s + i.quantity, 0)} items)</span>
                    <span>{formatPrice(subtotal)}</span>
                  </div>
                  <div className="flex justify-between text-stone-600">
                    <span>Shipping</span>
                    <span className={shipping === 0 ? "text-green-600 font-medium" : ""}>{shipping === 0 ? "Free" : formatPrice(shipping)}</span>
                  </div>
                  {shipping > 0 && (
                    <p className="text-xs text-stone-400">Add {formatPrice(999 - subtotal)} more for free shipping</p>
                  )}
                  <div className="border-t border-stone-100 pt-3 flex justify-between font-semibold text-brand">
                    <span>Total</span>
                    <span>{formatPrice(total)}</span>
                  </div>
                </div>
                <button onClick={() => navigate("/checkout")} className="btn-primary w-full mt-5 flex items-center justify-center gap-2">
                  Proceed to Checkout <ArrowRight size={16} />
                </button>
                <Link to="/shop" className="block text-center text-sm text-stone-500 hover:text-brand mt-3 transition-colors">
                  Continue Shopping
                </Link>
              </div>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
}
