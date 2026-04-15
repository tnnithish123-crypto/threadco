import { Link } from "react-router-dom";
import { Globe, MessageCircle, Share2, Mail, Phone, MapPin } from "lucide-react";

export default function Footer() {
  return (
    <footer className="bg-brand text-white mt-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12">
          {/* Brand */}
          <div>
            <span className="font-display text-2xl font-semibold tracking-tight">
              Thread<span className="text-brand-accent">Co</span>
            </span>
            <p className="mt-3 text-stone-400 text-sm leading-relaxed">
              Crafting timeless clothing for the modern wardrobe. Quality fabrics, thoughtful design.
            </p>
            <div className="flex gap-4 mt-5">
              {[Globe, MessageCircle, Share2].map((Icon, i) => (
                <a key={i} href="#" className="w-9 h-9 rounded-full bg-white/10 flex items-center justify-center hover:bg-brand-accent transition-colors">
                  <Icon size={15} />
                </a>
              ))}
            </div>
          </div>

          {/* Shop */}
          <div>
            <h4 className="font-semibold text-sm tracking-widest uppercase text-stone-300 mb-4">Shop</h4>
            <ul className="space-y-2.5">
              {[
                { label: "Men's Collection", href: "/shop?category=men" },
                { label: "Women's Collection", href: "/shop?category=women" },
                { label: "Kids' Collection", href: "/shop?category=kids" },
                { label: "New Arrivals", href: "/shop" },
                { label: "Sale", href: "/shop?sale=true" },
              ].map((link) => (
                <li key={link.label}>
                  <Link to={link.href} className="text-stone-400 text-sm hover:text-white transition-colors">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Help */}
          <div>
            <h4 className="font-semibold text-sm tracking-widest uppercase text-stone-300 mb-4">Help</h4>
            <ul className="space-y-2.5">
              {[
                { label: "My Account", href: "/profile" },
                { label: "Order History", href: "/profile#orders" },
                { label: "Track Order", href: "/profile" },
                { label: "Returns & Refunds", href: "/terms" },
                { label: "Terms & Conditions", href: "/terms" },
              ].map((link) => (
                <li key={link.label}>
                  <Link to={link.href} className="text-stone-400 text-sm hover:text-white transition-colors">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="font-semibold text-sm tracking-widest uppercase text-stone-300 mb-4">Contact</h4>
            <ul className="space-y-3">
              <li className="flex items-start gap-3 text-stone-400 text-sm">
                <Mail size={15} className="mt-0.5 shrink-0 text-brand-accent" />
                <span>support@threadco.com</span>
              </li>
              <li className="flex items-start gap-3 text-stone-400 text-sm">
                <Phone size={15} className="mt-0.5 shrink-0 text-brand-accent" />
                <span>+91 98765 43210</span>
              </li>
              <li className="flex items-start gap-3 text-stone-400 text-sm">
                <MapPin size={15} className="mt-0.5 shrink-0 text-brand-accent" />
                <span>Tiruppur, Tamil Nadu, India</span>
              </li>
            </ul>
            <div className="mt-5">
              <p className="text-stone-500 text-xs">Subscribe for updates</p>
              <div className="flex mt-2 gap-2">
                <input
                  type="email"
                  placeholder="Your email"
                  className="flex-1 bg-white/10 text-white text-sm px-3 py-2 rounded-lg border border-white/20 placeholder:text-stone-500 focus:outline-none focus:border-brand-accent"
                />
                <button className="px-3 py-2 bg-brand-accent rounded-lg text-xs font-medium hover:opacity-90 transition-opacity">
                  Join
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="border-t border-white/10 mt-12 pt-6 flex flex-col md:flex-row justify-between items-center gap-3">
          <p className="text-stone-500 text-xs">
            © {new Date().getFullYear()} ThreadCo. All rights reserved.
          </p>
          <div className="flex items-center gap-4">
            <img src="https://razorpay.com/assets/razorpay-glyph.svg" alt="Razorpay" className="h-5 opacity-40 invert" />
            <span className="text-stone-600 text-xs">Secure payments by Razorpay</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
