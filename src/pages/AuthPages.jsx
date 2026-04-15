import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { Eye, EyeOff, Loader } from "lucide-react";
import { signIn, signUp } from "../lib/supabase";
import Layout from "../components/layout/Layout";
import toast from "react-hot-toast";

function AuthLayout({ children, title, subtitle }) {
  return (
    <Layout noFooter>
      <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md">
          <div className="text-center mb-8">
            <Link to="/" className="font-display text-3xl font-semibold">
              Thread<span className="text-brand-accent">Co</span>
            </Link>
            <h1 className="font-display text-2xl font-medium mt-4 mb-1">{title}</h1>
            <p className="text-stone-400 text-sm">{subtitle}</p>
          </div>
          <div className="card p-8">{children}</div>
        </div>
      </div>
    </Layout>
  );
}

export function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const redirect = searchParams.get("redirect") || "/";

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) { toast.error("Please fill all fields"); return; }
    setLoading(true);
    const { error } = await signIn(email, password);
    if (error) toast.error(error.message || "Login failed");
    else { toast.success("Welcome back!"); navigate(redirect); }
    setLoading(false);
  };

  return (
    <AuthLayout title="Welcome back" subtitle="Sign in to your ThreadCo account">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-xs font-medium text-stone-600 mb-1.5">Email Address</label>
          <input
            type="email"
            value={email}
            onChange={e => setEmail(e.target.value)}
            placeholder="your@email.com"
            className="input-field"
            autoComplete="email"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-stone-600 mb-1.5">Password</label>
          <div className="relative">
            <input
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={e => setPassword(e.target.value)}
              placeholder="Enter your password"
              className="input-field pr-10"
              autoComplete="current-password"
            />
            <button type="button" onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400">
              {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>
        </div>
        <div className="flex justify-end">
          <button type="button" className="text-xs text-brand-accent hover:underline">Forgot password?</button>
        </div>
        <button type="submit" disabled={loading} className="btn-primary w-full flex items-center justify-center gap-2">
          {loading ? <><Loader size={16} className="animate-spin" /> Signing in...</> : "Sign In"}
        </button>
      </form>
      <div className="mt-6 text-center text-sm text-stone-500">
        Don't have an account?{" "}
        <Link to="/signup" className="text-brand-accent font-medium hover:underline">Create one</Link>
      </div>
      <div className="mt-6 pt-6 border-t border-stone-100">
        <p className="text-xs text-stone-400 text-center mb-3">Or continue as demo</p>
        <button
          onClick={() => { setEmail("demo@threadco.com"); setPassword("demo1234"); }}
          className="w-full border border-stone-200 text-stone-600 text-sm py-2.5 rounded-xl hover:bg-cream-50 transition-colors"
        >
          Use Demo Credentials
        </button>
      </div>
    </AuthLayout>
  );
}

export function SignupPage() {
  const [form, setForm] = useState({ full_name: "", email: "", password: "", confirm: "" });
  const [showPwd, setShowPwd] = useState(false);
  const [agreed, setAgreed] = useState(false);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const set = (field) => (e) => setForm(f => ({ ...f, [field]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.full_name || !form.email || !form.password) { toast.error("Please fill all fields"); return; }
    if (form.password.length < 8) { toast.error("Password must be at least 8 characters"); return; }
    if (form.password !== form.confirm) { toast.error("Passwords don't match"); return; }
    if (!agreed) { toast.error("Please accept the terms and conditions"); return; }
    setLoading(true);
    const { error } = await signUp(form.email, form.password, form.full_name);
    if (error) toast.error(error.message || "Signup failed");
    else {
      toast.success("Account created! Please check your email to verify.");
      navigate("/login");
    }
    setLoading(false);
  };

  return (
    <AuthLayout title="Create account" subtitle="Join ThreadCo for the best fashion experience">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-xs font-medium text-stone-600 mb-1.5">Full Name</label>
          <input type="text" value={form.full_name} onChange={set("full_name")} placeholder="Your full name" className="input-field" />
        </div>
        <div>
          <label className="block text-xs font-medium text-stone-600 mb-1.5">Email Address</label>
          <input type="email" value={form.email} onChange={set("email")} placeholder="your@email.com" className="input-field" />
        </div>
        <div>
          <label className="block text-xs font-medium text-stone-600 mb-1.5">Password</label>
          <div className="relative">
            <input
              type={showPwd ? "text" : "password"}
              value={form.password}
              onChange={set("password")}
              placeholder="Minimum 8 characters"
              className="input-field pr-10"
            />
            <button type="button" onClick={() => setShowPwd(!showPwd)} className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400">
              {showPwd ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>
        </div>
        <div>
          <label className="block text-xs font-medium text-stone-600 mb-1.5">Confirm Password</label>
          <input type="password" value={form.confirm} onChange={set("confirm")} placeholder="Confirm your password" className="input-field" />
        </div>
        <label className="flex items-start gap-3 cursor-pointer">
          <input type="checkbox" checked={agreed} onChange={e => setAgreed(e.target.checked)} className="mt-1 accent-brand-accent" />
          <span className="text-xs text-stone-500">
            I agree to the{" "}
            <Link to="/terms" className="text-brand-accent hover:underline">Terms & Conditions</Link>
            {" "}including the returns, refunds, and payment policies.
          </span>
        </label>
        <button type="submit" disabled={loading} className="btn-primary w-full flex items-center justify-center gap-2">
          {loading ? <><Loader size={16} className="animate-spin" /> Creating account...</> : "Create Account"}
        </button>
      </form>
      <div className="mt-6 text-center text-sm text-stone-500">
        Already have an account?{" "}
        <Link to="/login" className="text-brand-accent font-medium hover:underline">Sign in</Link>
      </div>
    </AuthLayout>
  );
}
