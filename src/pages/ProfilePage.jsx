import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { User, Package, LogOut, ChevronRight, MapPin, Mail, Phone, Clock } from "lucide-react";
import { useAuthStore } from "../store";
import { getUserOrders, signOut } from "../lib/supabase";
import { formatPrice } from "../lib/mockData";
import { Badge, Spinner } from "../components/ui";
import Layout from "../components/layout/Layout";
import toast from "react-hot-toast";

const STATUS_VARIANT = { confirmed: "success", shipped: "accent", delivered: "success", cancelled: "danger", pending: "warning" };

export default function ProfilePage() {
  const { user, setUser } = useAuthStore();
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [loadingOrders, setLoadingOrders] = useState(true);
  const [activeTab, setActiveTab] = useState("profile");

  useEffect(() => {
    if (!user) { navigate("/login"); return; }
    fetchOrders();
  }, [user]);

  const fetchOrders = async () => {
    setLoadingOrders(true);
    const { data } = await getUserOrders(user.id);
    setOrders(data || []);
    setLoadingOrders(false);
  };

  const handleSignOut = async () => {
    const { error } = await signOut();
    if (!error) { setUser(null); toast.success("Signed out"); navigate("/"); }
  };

  if (!user) return null;

  const fullName = user.user_metadata?.full_name || user.email?.split("@")[0];
  const initials = fullName?.split(" ").map(n => n[0]).join("").toUpperCase().slice(0, 2);

  return (
    <Layout>
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10">
        {/* Header */}
        <div className="flex items-center gap-4 mb-10">
          <div className="w-16 h-16 rounded-2xl bg-brand text-white flex items-center justify-center font-display text-xl font-medium">
            {initials}
          </div>
          <div>
            <h1 className="font-display text-2xl font-medium">{fullName}</h1>
            <p className="text-stone-400 text-sm">{user.email}</p>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-1 bg-cream-100 p-1 rounded-xl mb-8 w-fit">
          {[
            { id: "profile", label: "Profile", icon: User },
            { id: "orders", label: `Orders`, icon: Package },
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-medium transition-all ${
                activeTab === tab.id ? "bg-white shadow-sm text-brand" : "text-stone-500 hover:text-brand"
              }`}
            >
              <tab.icon size={15} />
              {tab.label}
            </button>
          ))}
        </div>

        {/* Profile Tab */}
        {activeTab === "profile" && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="card p-6">
              <h2 className="font-display text-lg font-medium mb-5">Account Details</h2>
              <div className="space-y-4">
                {[
                  { icon: User, label: "Full Name", value: fullName },
                  { icon: Mail, label: "Email", value: user.email },
                  { icon: Clock, label: "Member Since", value: new Date(user.created_at).toLocaleDateString("en-IN", { year: "numeric", month: "long" }) },
                ].map((item, i) => (
                  <div key={i} className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-cream-100 flex items-center justify-center shrink-0">
                      <item.icon size={15} className="text-stone-500" />
                    </div>
                    <div>
                      <p className="text-xs text-stone-400">{item.label}</p>
                      <p className="text-sm font-medium text-brand">{item.value}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-4">
              <div className="card p-6">
                <h2 className="font-display text-lg font-medium mb-4">Quick Actions</h2>
                <div className="space-y-2">
                  {[
                    { label: "Browse Shop", href: "/shop", icon: Package },
                    { label: "View Cart", href: "/cart", icon: Package },
                    { label: "Terms & Conditions", href: "/terms", icon: ChevronRight },
                  ].map((item, i) => (
                    <Link key={i} to={item.href}
                      className="flex items-center justify-between py-2.5 px-3 rounded-xl hover:bg-cream-100 transition-colors group">
                      <span className="text-sm text-stone-600 group-hover:text-brand">{item.label}</span>
                      <ChevronRight size={15} className="text-stone-400" />
                    </Link>
                  ))}
                </div>
              </div>

              <button
                onClick={handleSignOut}
                className="w-full flex items-center gap-2 justify-center py-3 border border-red-100 text-red-400 rounded-xl hover:bg-red-50 transition-colors text-sm font-medium"
              >
                <LogOut size={15} /> Sign Out
              </button>
            </div>
          </div>
        )}

        {/* Orders Tab */}
        {activeTab === "orders" && (
          <div>
            {loadingOrders ? (
              <div className="flex justify-center py-16"><Spinner size="lg" /></div>
            ) : orders.length === 0 ? (
              <div className="text-center py-20">
                <Package size={48} className="text-stone-200 mx-auto mb-4" />
                <p className="font-display text-xl text-stone-400">No orders yet</p>
                <p className="text-stone-400 text-sm mt-2 mb-6">Your order history will appear here</p>
                <Link to="/shop" className="btn-primary text-sm">Start Shopping</Link>
              </div>
            ) : (
              <div className="space-y-4">
                {orders.map(order => (
                  <div key={order.id} className="card p-5">
                    <div className="flex items-start justify-between mb-4">
                      <div>
                        <p className="text-xs text-stone-400 font-mono">#{order.id?.slice(0, 8).toUpperCase()}</p>
                        <p className="text-sm font-medium text-brand mt-0.5">
                          {new Date(order.created_at).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })}
                        </p>
                      </div>
                      <div className="text-right">
                        <Badge variant={STATUS_VARIANT[order.status] || "default"}>
                          {order.status?.charAt(0).toUpperCase() + order.status?.slice(1)}
                        </Badge>
                        <p className="font-semibold text-brand mt-1.5">{formatPrice(order.total_price)}</p>
                      </div>
                    </div>

                    {order.products && order.products.length > 0 && (
                      <div className="flex gap-2 overflow-x-auto pb-1">
                        {order.products.slice(0, 4).map((item, i) => (
                          <div key={i} className="shrink-0 w-14 h-16 rounded-lg overflow-hidden bg-cream-100">
                            {item.image && <img src={item.image} alt={item.name} className="w-full h-full object-cover" />}
                          </div>
                        ))}
                        {order.products.length > 4 && (
                          <div className="shrink-0 w-14 h-16 rounded-lg bg-cream-100 flex items-center justify-center">
                            <span className="text-xs text-stone-400">+{order.products.length - 4}</span>
                          </div>
                        )}
                      </div>
                    )}

                    <div className="flex items-center justify-between mt-3 pt-3 border-t border-stone-50">
                      <div className="flex items-center gap-1.5 text-xs text-stone-400">
                        <MapPin size={12} />
                        <span>{order.shipping_address?.city}, {order.shipping_address?.state}</span>
                      </div>
                      {order.payment_id && (
                        <span className="text-xs font-mono text-stone-400">
                          Pay ID: {order.payment_id.slice(0, 12)}...
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </Layout>
  );
}
