import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { ChevronRight, MapPin, CreditCard, CheckCircle, Loader } from "lucide-react";
import { useCartStore, useAuthStore } from "../store";
import { formatPrice } from "../lib/mockData";
import { createOrder } from "../lib/supabase";
import { initiatePayment } from "../lib/razorpay";
import Layout from "../components/layout/Layout";
import toast from "react-hot-toast";

const STEPS = ["Cart", "Address", "Payment", "Confirmation"];

export default function CheckoutPage() {
  const { items, getTotal, clearAll } = useCartStore();
  const { user } = useAuthStore();
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [processing, setProcessing] = useState(false);
  const [orderId, setOrderId] = useState(null);

  const [address, setAddress] = useState({
    full_name: user?.user_metadata?.full_name || "",
    phone: "",
    email: user?.email || "",
    address_line: "",
    city: "",
    state: "",
    pincode: "",
  });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (!user) navigate("/login?redirect=/checkout");
    if (items.length === 0 && step < 3) navigate("/cart");
  }, [user, items]);

  const subtotal = getTotal();
  const shipping = subtotal >= 999 ? 0 : 99;
  const total = subtotal + shipping;

  const validate = () => {
    const e = {};
    if (!address.full_name.trim()) e.full_name = "Name is required";
    if (!address.phone.match(/^[6-9]\d{9}$/)) e.phone = "Enter valid 10-digit mobile number";
    if (!address.email.match(/\S+@\S+\.\S+/)) e.email = "Enter valid email";
    if (!address.address_line.trim()) e.address_line = "Address is required";
    if (!address.city.trim()) e.city = "City is required";
    if (!address.state.trim()) e.state = "State is required";
    if (!address.pincode.match(/^\d{6}$/)) e.pincode = "Enter valid 6-digit pincode";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleAddressSubmit = () => {
    if (validate()) setStep(2);
  };

  const handlePayment = async () => {
    setProcessing(true);
    try {
      initiatePayment({
        amount: total,
        orderId: `ORDER_${Date.now()}`,
        name: address.full_name,
        email: address.email,
        phone: address.phone,
        onSuccess: async (paymentInfo) => {
          // Create order in Supabase
          const orderData = {
            user_id: user.id,
            products: items.map(i => ({
              product_id: i.product_id,
              name: i.products?.name,
              price: i.products?.price,
              quantity: i.quantity,
              size: i.size,
              image: i.products?.images?.[0],
            })),
            total_price: total,
            status: "confirmed",
            payment_id: paymentInfo.razorpay_payment_id,
            shipping_address: address,
          };
          const { data, error } = await createOrder(orderData);
          if (!error) {
            setOrderId(data?.id || `ORD${Date.now()}`);
            await clearAll(user.id);
            setStep(3);
          } else {
            toast.error("Order saved but encountered an issue. Contact support.");
            setStep(3);
            setOrderId(`ORD${Date.now()}`);
          }
          setProcessing(false);
        },
        onFailure: (msg) => {
          toast.error(msg || "Payment failed. Please try again.");
          setProcessing(false);
        },
      });
    } catch (err) {
      toast.error("Payment initialization failed.");
      setProcessing(false);
    }
  };

  const renderInput = (label, field, placeholder, type = "text") => (
    <div>
      <label className="block text-xs font-medium text-stone-600 mb-1.5">{label}</label>
      <input
        type={type}
        value={address[field]}
        onChange={e => { setAddress(a => ({ ...a, [field]: e.target.value })); setErrors(e => ({ ...e, [field]: "" })); }}
        placeholder={placeholder}
        className={`input-field ${errors[field] ? "border-red-300 focus:border-red-400 focus:ring-red-100" : ""}`}
      />
      {errors[field] && <p className="text-xs text-red-400 mt-1">{errors[field]}</p>}
    </div>
  );

  return (
    <Layout>
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10">
        {/* Progress */}
        <div className="flex items-center justify-center gap-2 mb-12">
          {STEPS.slice(1).map((s, i) => (
            <div key={s} className="flex items-center gap-2">
              <div className={`flex items-center gap-2 text-sm font-medium ${
                i + 1 === step ? "text-brand" : i + 1 < step ? "text-brand-accent" : "text-stone-400"
              }`}>
                <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs border-2 ${
                  i + 1 === step ? "border-brand bg-brand text-white" :
                  i + 1 < step ? "border-brand-accent bg-brand-accent text-white" : "border-stone-200"
                }`}>
                  {i + 1 < step ? "✓" : i + 1}
                </div>
                <span className="hidden sm:inline">{s}</span>
              </div>
              {i < STEPS.length - 2 && <div className={`w-12 h-0.5 ${i + 1 < step ? "bg-brand-accent" : "bg-stone-200"}`} />}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
          <div className="lg:col-span-2">
            {/* Step 1: Address */}
            {step === 1 && (
              <div className="card p-6">
                <h2 className="font-display text-xl font-medium mb-6 flex items-center gap-2">
                  <MapPin size={20} className="text-brand-accent" /> Delivery Address
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {renderInput("Full Name *", "full_name", "Your full name")}
                  {renderInput("Phone Number *", "phone", "10-digit mobile number", "tel")}
                  <div className="sm:col-span-2">
                    {renderInput("Email Address *", "email", "your@email.com", "email")}
                  </div>
                  <div className="sm:col-span-2">
                    {renderInput("Address *", "address_line", "House/Flat No., Street, Area")}
                  </div>
                  {renderInput("City *", "city", "City")}
                  {renderInput("State *", "state", "State")}
                  {renderInput("Pincode *", "pincode", "6-digit pincode")}
                </div>
                <button onClick={handleAddressSubmit} className="btn-primary mt-6 flex items-center gap-2">
                  Continue to Payment <ChevronRight size={16} />
                </button>
              </div>
            )}

            {/* Step 2: Payment */}
            {step === 2 && (
              <div className="space-y-4">
                <div className="card p-6">
                  <h2 className="font-display text-xl font-medium mb-4 flex items-center gap-2">
                    <CreditCard size={20} className="text-brand-accent" /> Payment
                  </h2>
                  <div className="bg-cream-100 rounded-xl p-4 mb-4">
                    <p className="text-sm font-medium text-brand">Razorpay — Secure Payment</p>
                    <p className="text-xs text-stone-400 mt-1">Pay with UPI, Card, Net Banking, Wallets & more</p>
                    <div className="flex gap-2 mt-3">
                      {["UPI", "Visa", "MC", "NB"].map(m => (
                        <span key={m} className="text-xs bg-white border border-stone-200 px-2 py-1 rounded font-mono">{m}</span>
                      ))}
                    </div>
                  </div>
                  <div className="bg-amber-50 border border-amber-100 rounded-xl p-3 mb-4">
                    <p className="text-xs text-amber-700">🔒 Your payment is secured with 256-bit SSL encryption. We do not store any payment details.</p>
                  </div>
                  <div className="flex gap-3">
                    <button onClick={() => setStep(1)} className="btn-outline text-sm">← Back</button>
                    <button
                      onClick={handlePayment}
                      disabled={processing}
                      className="btn-accent flex items-center gap-2 flex-1 justify-center"
                    >
                      {processing ? <><Loader size={16} className="animate-spin" /> Processing...</> : `Pay ${formatPrice(total)} Securely`}
                    </button>
                  </div>
                </div>

                <div className="card p-5">
                  <h3 className="text-sm font-medium mb-3">Delivery to:</h3>
                  <p className="text-sm text-stone-600">{address.full_name}</p>
                  <p className="text-sm text-stone-500">{address.address_line}, {address.city}</p>
                  <p className="text-sm text-stone-500">{address.state} — {address.pincode}</p>
                  <p className="text-sm text-stone-500">{address.phone}</p>
                </div>
              </div>
            )}

            {/* Step 3: Confirmation */}
            {step === 3 && (
              <div className="card p-8 text-center">
                <div className="w-20 h-20 bg-green-50 rounded-full flex items-center justify-center mx-auto mb-4">
                  <CheckCircle size={40} className="text-green-500" />
                </div>
                <h2 className="font-display text-2xl font-medium text-brand mb-2">Order Confirmed!</h2>
                <p className="text-stone-500 text-sm mb-4">Thank you for your purchase. We'll email you the order details.</p>
                {orderId && (
                  <div className="bg-cream-100 rounded-xl px-6 py-3 inline-block mb-6">
                    <p className="text-xs text-stone-400">Order ID</p>
                    <p className="font-mono font-medium text-brand text-sm">{orderId}</p>
                  </div>
                )}
                <div className="bg-cream-50 rounded-xl p-4 text-sm text-stone-600 mb-6 text-left space-y-1">
                  <p>📦 Estimated delivery: <strong>3–5 business days</strong></p>
                  <p>📧 Confirmation sent to: <strong>{address.email}</strong></p>
                  <p>📍 Delivering to: <strong>{address.city}, {address.state}</strong></p>
                </div>
                <div className="flex gap-3 justify-center">
                  <Link to="/profile" className="btn-outline text-sm">View Orders</Link>
                  <Link to="/shop" className="btn-primary text-sm">Continue Shopping</Link>
                </div>
              </div>
            )}
          </div>

          {/* Order Summary */}
          {step < 3 && (
            <div className="card p-5 h-fit">
              <h3 className="font-display text-lg font-medium mb-4">Order Summary</h3>
              <div className="space-y-3 mb-4">
                {items.map(item => (
                  <div key={item.id} className="flex gap-3 items-center">
                    <img src={item.products?.images?.[0]} alt="" className="w-12 h-14 rounded-lg object-cover bg-cream-100" />
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-medium text-brand line-clamp-1">{item.products?.name}</p>
                      {item.size && <p className="text-xs text-stone-400">Size: {item.size}</p>}
                      <p className="text-xs text-stone-400">Qty: {item.quantity}</p>
                    </div>
                    <p className="text-sm font-semibold shrink-0">{formatPrice((item.products?.price || 0) * item.quantity)}</p>
                  </div>
                ))}
              </div>
              <div className="border-t border-stone-100 pt-4 space-y-2 text-sm">
                <div className="flex justify-between text-stone-500">
                  <span>Subtotal</span><span>{formatPrice(subtotal)}</span>
                </div>
                <div className="flex justify-between text-stone-500">
                  <span>Shipping</span>
                  <span className={shipping === 0 ? "text-green-600 font-medium" : ""}>{shipping === 0 ? "Free" : formatPrice(shipping)}</span>
                </div>
                <div className="flex justify-between font-semibold text-brand pt-2 border-t border-stone-100">
                  <span>Total</span><span>{formatPrice(total)}</span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
}
