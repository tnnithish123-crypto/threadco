import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Plus, Edit2, Trash2, Package, ShoppingCart, Users, TrendingUp, X, Save, Loader } from "lucide-react";
import { useAuthStore } from "../store";
import { formatPrice } from "../lib/mockData";
import { getAllOrders, createProduct, updateProduct, deleteProduct, getProducts, uploadProductImage } from "../lib/supabase";
import { Badge, Spinner } from "../components/ui";
import Layout from "../components/layout/Layout";
import toast from "react-hot-toast";

const STATUS_VARIANT = { confirmed: "success", shipped: "accent", delivered: "success", cancelled: "danger", pending: "warning" };
const EMPTY_PRODUCT = { name: "", price: "", original_price: "", category: "men", description: "", sizes: [], stock: "", images: [""], featured: false };

export default function AdminPage() {
  const { user, isAdmin } = useAuthStore();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("dashboard");
  const [products, setProducts] = useState([]);
  const [loadingProducts, setLoadingProducts] = useState(true);
  const [orders, setOrders] = useState([]);
  const [loadingOrders, setLoadingOrders] = useState(true);
  const [editProduct, setEditProduct] = useState(null);
  const [productForm, setProductForm] = useState(EMPTY_PRODUCT);
  const [saving, setSaving] = useState(false);
  const [uploadingImg, setUploadingImg] = useState(false);
  const [showModal, setShowModal] = useState(false);

  useEffect(() => {
    if (!user) { navigate("/login"); return; }
    if (!isAdmin) { navigate("/"); toast.error("Admin access required"); return; }
    fetchOrders();
    fetchProducts();
  }, [user, isAdmin]);

  const fetchProducts = async () => {
    setLoadingProducts(true);
    const { data } = await getProducts();
    if (data) setProducts(data);
    setLoadingProducts(false);
  };

  const fetchOrders = async () => {
    setLoadingOrders(true);
    const { data } = await getAllOrders();
    setOrders(data || []);
    setLoadingOrders(false);
  };

  const openAdd = () => { setEditProduct(null); setProductForm(EMPTY_PRODUCT); setShowModal(true); };
  const openEdit = (p) => {
    setEditProduct(p);
    setProductForm({ ...p, price: String(p.price), original_price: String(p.original_price || ""), stock: String(p.stock) });
    setShowModal(true);
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingImg(true);
    const path = `products/${Date.now()}_${file.name}`;
    const { url, error } = await uploadProductImage(file, path);
    if (url) {
      setProductForm(p => ({ ...p, images: [url, ...(p.images || []).slice(1)] }));
      toast.success("Image uploaded!");
    } else {
      toast.error("Failed to upload image");
    }
    setUploadingImg(false);
  };

  const handleSave = async () => {
    if (!productForm.name || !productForm.price) { toast.error("Name and price are required"); return; }
    setSaving(true);
    const payload = {
      ...productForm,
      price: Number(productForm.price),
      original_price: productForm.original_price ? Number(productForm.original_price) : null,
      stock: Number(productForm.stock || 0),
    };
    if (editProduct) {
      const { error } = await updateProduct(editProduct.id, payload);
      if (!error) { setProducts(ps => ps.map(p => p.id === editProduct.id ? { ...p, ...payload } : p)); toast.success("Product updated"); }
      else toast.error("Failed to update");
    } else {
      const { data, error } = await createProduct(payload);
      if (!error && data) { setProducts(ps => [data, ...ps]); toast.success("Product added"); }
      else { setProducts(ps => [{ ...payload, id: `mock-${Date.now()}` }, ...ps]); toast.success("Product added (demo mode)"); }
    }
    setSaving(false);
    setShowModal(false);
  };

  const handleDelete = async (id) => {
    if (!confirm("Delete this product?")) return;
    const { error } = await deleteProduct(id);
    if (!error) { setProducts(ps => ps.filter(p => p.id !== id)); toast.success("Product deleted"); }
    else { setProducts(ps => ps.filter(p => p.id !== id)); toast.success("Product deleted (demo)"); }
  };

  const setSizes = (size) => {
    setProductForm(f => ({
      ...f,
      sizes: f.sizes.includes(size) ? f.sizes.filter(s => s !== size) : [...f.sizes, size],
    }));
  };

  const stats = [
    { label: "Total Products", value: products.length, icon: Package, color: "bg-blue-50 text-blue-600" },
    { label: "Total Orders", value: orders.length, icon: ShoppingCart, color: "bg-green-50 text-green-600" },
    { label: "Revenue", value: formatPrice(orders.reduce((s, o) => s + (o.total_price || 0), 0)), icon: TrendingUp, color: "bg-amber-50 text-amber-600" },
    { label: "Active Users", value: "—", icon: Users, color: "bg-purple-50 text-purple-600" },
  ];

  return (
    <Layout>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="font-display text-3xl font-medium">Admin Panel</h1>
            <p className="text-stone-400 text-sm mt-1">Manage your ThreadCo store</p>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-1 bg-cream-100 p-1 rounded-xl mb-8 w-fit flex-wrap">
          {["dashboard", "products", "orders"].map(tab => (
            <button key={tab} onClick={() => setActiveTab(tab)}
              className={`px-5 py-2.5 rounded-lg text-sm font-medium capitalize transition-all ${
                activeTab === tab ? "bg-white shadow-sm text-brand" : "text-stone-500 hover:text-brand"
              }`}>
              {tab}
            </button>
          ))}
        </div>

        {/* Dashboard */}
        {activeTab === "dashboard" && (
          <div>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
              {stats.map((s, i) => (
                <div key={i} className="card p-5">
                  <div className={`w-10 h-10 rounded-xl ${s.color} flex items-center justify-center mb-3`}>
                    <s.icon size={18} />
                  </div>
                  <p className="text-xs text-stone-400">{s.label}</p>
                  <p className="font-display text-2xl font-medium text-brand mt-0.5">{s.value}</p>
                </div>
              ))}
            </div>
            <div className="card p-5">
              <h2 className="font-display text-lg font-medium mb-4">Recent Orders</h2>
              {loadingOrders ? <Spinner /> : orders.slice(0, 5).map(order => (
                <div key={order.id} className="flex items-center justify-between py-3 border-b border-stone-50 last:border-0">
                  <div>
                    <p className="text-sm font-medium">#{order.id?.slice(0, 8).toUpperCase()}</p>
                    <p className="text-xs text-stone-400">{new Date(order.created_at).toLocaleDateString("en-IN")}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <Badge variant={STATUS_VARIANT[order.status] || "default"}>{order.status}</Badge>
                    <span className="font-semibold text-sm">{formatPrice(order.total_price)}</span>
                  </div>
                </div>
              ))}
              {orders.length === 0 && !loadingOrders && <p className="text-stone-400 text-sm text-center py-4">No orders yet</p>}
            </div>
          </div>
        )}

        {/* Products */}
        {activeTab === "products" && (
          <div>
            <div className="flex justify-between items-center mb-4">
              <p className="text-stone-500 text-sm">{loadingProducts ? "Loading..." : `${products.length} products`}</p>
              <button onClick={openAdd} className="btn-accent flex items-center gap-2 text-sm">
                <Plus size={15} /> Add Product
              </button>
            </div>
            <div className="card overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-cream-50 border-b border-stone-100">
                    <tr>
                      {["Product", "Category", "Price", "Stock", "Featured", "Actions"].map(h => (
                        <th key={h} className="text-left px-4 py-3 text-xs font-medium text-stone-500 uppercase tracking-wide whitespace-nowrap">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-50">
                    {products.map(p => (
                      <tr key={p.id} className="hover:bg-cream-50 transition-colors">
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-3">
                            <img src={p.images?.[0]} alt={p.name} className="w-10 h-12 object-cover rounded-lg bg-cream-100" />
                            <span className="font-medium text-brand max-w-[160px] truncate">{p.name}</span>
                          </div>
                        </td>
                        <td className="px-4 py-3 capitalize text-stone-500">{p.category}</td>
                        <td className="px-4 py-3 font-medium">{formatPrice(p.price)}</td>
                        <td className="px-4 py-3">
                          <Badge variant={p.stock > 10 ? "success" : p.stock > 0 ? "warning" : "danger"}>
                            {p.stock} left
                          </Badge>
                        </td>
                        <td className="px-4 py-3">
                          <span className={`w-2 h-2 rounded-full inline-block ${p.featured ? "bg-green-400" : "bg-stone-200"}`} />
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex gap-2">
                            <button onClick={() => openEdit(p)} className="p-1.5 hover:bg-cream-100 rounded-lg transition-colors text-stone-500 hover:text-brand">
                              <Edit2 size={14} />
                            </button>
                            <button onClick={() => handleDelete(p.id)} className="p-1.5 hover:bg-red-50 rounded-lg transition-colors text-stone-300 hover:text-red-400">
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* Orders */}
        {activeTab === "orders" && (
          <div>
            {loadingOrders ? (
              <div className="flex justify-center py-16"><Spinner size="lg" /></div>
            ) : orders.length === 0 ? (
              <div className="text-center py-20 text-stone-400">
                <ShoppingCart size={48} className="mx-auto mb-4 text-stone-200" />
                <p>No orders yet</p>
              </div>
            ) : (
              <div className="card overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="bg-cream-50 border-b border-stone-100">
                      <tr>
                        {["Order ID", "Date", "Items", "Total", "Payment", "Status"].map(h => (
                          <th key={h} className="text-left px-4 py-3 text-xs font-medium text-stone-500 uppercase tracking-wide whitespace-nowrap">{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-stone-50">
                      {orders.map(order => (
                        <tr key={order.id} className="hover:bg-cream-50 transition-colors">
                          <td className="px-4 py-3 font-mono text-xs text-stone-600">#{order.id?.slice(0, 8).toUpperCase()}</td>
                          <td className="px-4 py-3 text-stone-500 whitespace-nowrap">{new Date(order.created_at).toLocaleDateString("en-IN")}</td>
                          <td className="px-4 py-3 text-stone-500">{order.products?.length || 0}</td>
                          <td className="px-4 py-3 font-semibold">{formatPrice(order.total_price)}</td>
                          <td className="px-4 py-3 font-mono text-xs text-stone-400 max-w-[120px] truncate">{order.payment_id || "—"}</td>
                          <td className="px-4 py-3">
                            <Badge variant={STATUS_VARIANT[order.status] || "default"}>
                              {order.status || "pending"}
                            </Badge>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Product Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-white rounded-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto shadow-2xl">
            <div className="flex items-center justify-between p-6 border-b border-stone-100">
              <h2 className="font-display text-xl font-medium">{editProduct ? "Edit Product" : "Add Product"}</h2>
              <button onClick={() => setShowModal(false)} className="p-2 hover:bg-cream-100 rounded-full">
                <X size={18} />
              </button>
            </div>
            <div className="p-6 space-y-4">
              {[
                { label: "Product Name *", field: "name", placeholder: "e.g. Linen Relaxed Shirt" },
                { label: "Description", field: "description", placeholder: "Product description...", textarea: true },
              ].map(f => (
                <div key={f.field}>
                  <label className="block text-xs font-medium text-stone-600 mb-1.5">{f.label}</label>
                  {f.textarea ? (
                    <textarea
                      value={productForm[f.field] || ""}
                      onChange={e => setProductForm(p => ({ ...p, [f.field]: e.target.value }))}
                      placeholder={f.placeholder}
                      rows={3}
                      className="input-field resize-none"
                    />
                  ) : (
                    <input
                      type="text"
                      value={f.field === "images[0]" ? (productForm.images?.[0] || "") : (productForm[f.field] || "")}
                      onChange={e => {
                        if (f.field === "images[0]") setProductForm(p => ({ ...p, images: [e.target.value] }));
                        else setProductForm(p => ({ ...p, [f.field]: e.target.value }));
                      }}
                      placeholder={f.placeholder}
                      className="input-field"
                    />
                  )}
                </div>
              ))}
              
              <div>
                <label className="block text-xs font-medium text-stone-600 mb-1.5">Product Image *</label>
                <div className="flex items-center gap-4">
                  {productForm.images?.[0] && (
                    <img src={productForm.images[0]} alt="preview" className="w-16 h-16 object-cover rounded-lg border border-stone-200" />
                  )}
                  <div className="flex-1">
                    <input 
                      type="file" 
                      accept="image/*" 
                      onChange={handleImageUpload} 
                      disabled={uploadingImg}
                      className="block w-full text-sm text-stone-500 file:mr-4 file:py-2.5 file:px-4 file:rounded-xl file:border-0 file:text-sm file:font-semibold file:bg-cream-100 file:text-brand hover:file:bg-cream-200 transition-colors cursor-pointer disabled:opacity-50"
                    />
                  </div>
                  {uploadingImg && <Spinner size="sm" />}
                </div>
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-medium text-stone-600 mb-1.5">Price *</label>
                  <input type="number" value={productForm.price} onChange={e => setProductForm(p => ({ ...p, price: e.target.value }))} className="input-field" placeholder="1999" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-stone-600 mb-1.5">MRP</label>
                  <input type="number" value={productForm.original_price} onChange={e => setProductForm(p => ({ ...p, original_price: e.target.value }))} className="input-field" placeholder="2499" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-stone-600 mb-1.5">Stock</label>
                  <input type="number" value={productForm.stock} onChange={e => setProductForm(p => ({ ...p, stock: e.target.value }))} className="input-field" placeholder="50" />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-stone-600 mb-1.5">Category</label>
                <select value={productForm.category} onChange={e => setProductForm(p => ({ ...p, category: e.target.value }))} className="input-field">
                  {["men", "women", "kids"].map(c => <option key={c} value={c} className="capitalize">{c.charAt(0).toUpperCase() + c.slice(1)}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-stone-600 mb-2">Sizes</label>
                <div className="flex flex-wrap gap-2">
                  {["XS", "S", "M", "L", "XL", "XXL", "2Y", "4Y", "6Y", "8Y", "28", "30", "32", "34"].map(s => (
                    <button key={s} type="button" onClick={() => setSizes(s)}
                      className={`w-10 h-10 rounded-lg border text-xs font-medium transition-colors ${
                        productForm.sizes?.includes(s) ? "border-brand bg-brand text-white" : "border-stone-200 text-stone-600"
                      }`}>
                      {s}
                    </button>
                  ))}
                </div>
              </div>
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" checked={productForm.featured} onChange={e => setProductForm(p => ({ ...p, featured: e.target.checked }))} className="accent-brand-accent" />
                <span className="text-sm text-stone-600">Featured product (shown on homepage)</span>
              </label>
            </div>
            <div className="flex gap-3 p-6 border-t border-stone-100">
              <button onClick={() => setShowModal(false)} className="btn-outline flex-1 text-sm">Cancel</button>
              <button onClick={handleSave} disabled={saving} className="btn-primary flex-1 text-sm flex items-center justify-center gap-2">
                {saving ? <><Loader size={14} className="animate-spin" /> Saving...</> : <><Save size={14} /> Save Product</>}
              </button>
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
}
