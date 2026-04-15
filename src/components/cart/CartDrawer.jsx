import { useEffect } from "react";
import { Link } from "react-router-dom";
import { X, ShoppingBag, Minus, Plus, Trash2 } from "lucide-react";
import { useUIStore, useCartStore, useAuthStore } from "../../store";
import { formatPrice } from "../../lib/mockData";
import toast from "react-hot-toast";

export default function CartDrawer() {
  const { cartOpen, setCartOpen } = useUIStore();
  const { items, updateItem, removeItem, getTotal } = useCartStore();
  const { user } = useAuthStore();

  useEffect(() => {
    if (cartOpen) document.body.style.overflow = "hidden";
    else document.body.style.overflow = "";
    return () => { document.body.style.overflow = ""; };
  }, [cartOpen]);

  const handleUpdate = async (cartId, quantity) => {
    if (quantity < 1) return;
    const { error } = await updateItem(cartId, quantity, user?.id);
    if (error) toast.error("Failed to update quantity");
  };

  const handleRemove = async (cartId) => {
    const { error } = await removeItem(cartId, user?.id);
    if (error) toast.error("Failed to remove item");
    else toast.success("Item removed");
  };

  const total = getTotal();

  return (
    <>
      {/* Overlay */}
      {cartOpen && (
        <div
          className="fixed inset-0 bg-black/40 z-50 backdrop-blur-sm"
          onClick={() => setCartOpen(false)}
        />
      )}

      {/* Drawer */}
      <div className={`fixed top-0 right-0 h-full w-full max-w-md bg-white z-50 flex flex-col shadow-2xl transition-transform duration-300 ${
        cartOpen ? "translate-x-0" : "translate-x-full"
      }`}>
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-stone-100">
          <div className="flex items-center gap-2">
            <ShoppingBag size={20} className="text-brand" />
            <h2 className="font-display text-lg font-medium">Your Cart</h2>
            {items.length > 0 && (
              <span className="text-sm text-stone-400">({items.length})</span>
            )}
          </div>
          <button onClick={() => setCartOpen(false)} className="p-2 hover:bg-cream-100 rounded-full transition-colors">
            <X size={18} />
          </button>
        </div>

        {/* Items */}
        <div className="flex-1 overflow-y-auto px-6 py-4">
          {items.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center">
              <ShoppingBag size={48} className="text-stone-200 mb-4" />
              <p className="font-display text-lg text-stone-400">Your cart is empty</p>
              <p className="text-sm text-stone-400 mt-1 mb-6">Add some items to get started</p>
              <button onClick={() => setCartOpen(false)} className="btn-outline text-sm">
                Continue Shopping
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {items.map((item) => (
                <div key={item.id} className="flex gap-4 py-4 border-b border-stone-50">
                  <Link
                    to={`/product/${item.product_id}`}
                    onClick={() => setCartOpen(false)}
                    className="w-20 h-24 rounded-xl overflow-hidden bg-cream-100 shrink-0"
                  >
                    <img
                      src={item.products?.images?.[0]}
                      alt={item.products?.name}
                      className="w-full h-full object-cover"
                    />
                  </Link>
                  <div className="flex-1 min-w-0">
                    <Link
                      to={`/product/${item.product_id}`}
                      onClick={() => setCartOpen(false)}
                      className="text-sm font-medium text-brand hover:text-brand-accent transition-colors line-clamp-2"
                    >
                      {item.products?.name}
                    </Link>
                    {item.size && (
                      <p className="text-xs text-stone-400 mt-0.5">Size: {item.size}</p>
                    )}
                    <p className="text-sm font-semibold text-brand mt-1">
                      {formatPrice((item.products?.price || 0) * item.quantity)}
                    </p>
                    <div className="flex items-center gap-3 mt-2">
                      <div className="flex items-center gap-2 bg-cream-100 rounded-full px-2 py-1">
                        <button
                          onClick={() => handleUpdate(item.id, item.quantity - 1)}
                          className="w-5 h-5 flex items-center justify-center hover:text-brand-accent transition-colors"
                          disabled={item.quantity <= 1}
                        >
                          <Minus size={12} />
                        </button>
                        <span className="text-sm w-4 text-center font-medium">{item.quantity}</span>
                        <button
                          onClick={() => handleUpdate(item.id, item.quantity + 1)}
                          className="w-5 h-5 flex items-center justify-center hover:text-brand-accent transition-colors"
                        >
                          <Plus size={12} />
                        </button>
                      </div>
                      <button
                        onClick={() => handleRemove(item.id)}
                        className="text-stone-300 hover:text-red-400 transition-colors"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        {items.length > 0 && (
          <div className="px-6 py-5 border-t border-stone-100 space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-stone-600 text-sm">Subtotal</span>
              <span className="font-semibold text-brand">{formatPrice(total)}</span>
            </div>
            <p className="text-xs text-stone-400">Shipping calculated at checkout</p>
            {total >= 999 && (
              <p className="text-xs text-green-600 font-medium">🎉 You qualify for free shipping!</p>
            )}
            <Link
              to="/checkout"
              onClick={() => setCartOpen(false)}
              className="btn-primary w-full text-center block"
            >
              Proceed to Checkout
            </Link>
            <button
              onClick={() => setCartOpen(false)}
              className="w-full text-center text-sm text-stone-500 hover:text-brand transition-colors py-1"
            >
              Continue Shopping
            </button>
          </div>
        )}
      </div>
    </>
  );
}
