import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Truck, RefreshCw, ShieldCheck, Star } from "lucide-react";
import { CATEGORIES, HERO_SLIDES, formatPrice } from "../lib/mockData";
import { getProducts } from "../lib/supabase";
import { ProductCard, ProductCardSkeleton } from "../components/ui";
import Layout from "../components/layout/Layout";

export default function HomePage() {
  const [heroIdx, setHeroIdx] = useState(0);
  const [loading, setLoading] = useState(true);
  const [products, setProducts] = useState([]);

  useEffect(() => {
    const fetchProducts = async () => {
      const { data } = await getProducts({ featured: true });
      if (data) setProducts(data);
      setLoading(false);
    };
    fetchProducts();

    const interval = setInterval(() => setHeroIdx((i) => (i + 1) % HERO_SLIDES.length), 5000);
    return () => clearInterval(interval);
  }, []);

  const slide = HERO_SLIDES[heroIdx];

  return (
    <Layout>
      {/* Hero */}
      <section className="relative h-[90vh] min-h-[560px] overflow-hidden">
        {HERO_SLIDES.map((s, i) => (
          <div
            key={s.id}
            className={`absolute inset-0 transition-opacity duration-1000 ${i === heroIdx ? "opacity-100" : "opacity-0"}`}
          >
            <img src={s.image} alt={s.title} className="w-full h-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-r from-black/60 via-black/30 to-transparent" />
          </div>
        ))}

        <div className="relative z-10 h-full flex items-center">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 w-full">
            <div className="max-w-xl">
              <span className="inline-block bg-brand-accent text-white text-xs font-medium tracking-widest uppercase px-3 py-1.5 rounded-full mb-4 animate-fade-up">
                {slide.tag}
              </span>
              <h1 className="font-display text-5xl md:text-7xl font-medium text-white leading-none mb-3 animate-fade-up" style={{ animationDelay: "0.1s" }}>
                {slide.title}
              </h1>
              <p className="text-white/80 text-lg font-display italic mb-2 animate-fade-up" style={{ animationDelay: "0.15s" }}>
                {slide.subtitle}
              </p>
              <p className="text-white/70 text-sm max-w-sm leading-relaxed mb-8 animate-fade-up" style={{ animationDelay: "0.2s" }}>
                {slide.description}
              </p>
              <div className="flex gap-4 animate-fade-up" style={{ animationDelay: "0.3s" }}>
                <Link to={slide.link} className="btn-accent flex items-center gap-2">
                  {slide.cta} <ArrowRight size={16} />
                </Link>
                <Link to="/shop" className="border border-white/40 text-white px-6 py-3 rounded-full text-sm font-medium hover:bg-white/10 transition-colors">
                  All Collections
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* Dots */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex gap-2 z-10">
          {HERO_SLIDES.map((_, i) => (
            <button
              key={i}
              onClick={() => setHeroIdx(i)}
              className={`h-1 rounded-full transition-all duration-300 ${i === heroIdx ? "w-8 bg-white" : "w-2 bg-white/40"}`}
            />
          ))}
        </div>
      </section>

      {/* Trust Bar */}
      <section className="bg-cream-100 border-y border-stone-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
            {[
              { icon: Truck, text: "Free shipping above ₹999" },
              { icon: RefreshCw, text: "7-day easy returns" },
              { icon: ShieldCheck, text: "Secure payments" },
              { icon: Star, text: "4.8★ rated brand" },
            ].map((item, i) => (
              <div key={i} className="flex items-center justify-center gap-2 py-1">
                <item.icon size={16} className="text-brand-accent shrink-0" />
                <span className="text-xs font-medium text-stone-600">{item.text}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-20">
        <div className="text-center mb-12">
          <p className="text-xs tracking-widest uppercase text-brand-accent font-mono mb-2">Shop By</p>
          <h2 className="section-title">Collections</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {CATEGORIES.map((cat, i) => (
            <Link
              key={cat.id}
              to={`/shop?category=${cat.id}`}
              className="group relative overflow-hidden rounded-2xl aspect-[4/5] md:aspect-auto"
              style={{ minHeight: "360px" }}
            >
              <img
                src={cat.image}
                alt={cat.name}
                className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
              <div className="absolute bottom-0 left-0 right-0 p-6">
                <h3 className="font-display text-2xl font-medium text-white">{cat.name}</h3>
                <p className="text-white/70 text-sm mt-1">{cat.description}</p>
                <div className="flex items-center gap-1.5 mt-3 text-white text-sm font-medium group-hover:gap-3 transition-all">
                  <span>Shop {cat.name}</span>
                  <ArrowRight size={16} />
                </div>
              </div>
              <div className="absolute top-4 right-4 bg-white/20 backdrop-blur-sm text-white text-xs px-2 py-1 rounded-full">
                {cat.count}+ styles
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured Products */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pb-20">
        <div className="flex items-end justify-between mb-10">
          <div>
            <p className="text-xs tracking-widest uppercase text-brand-accent font-mono mb-2">Handpicked</p>
            <h2 className="section-title">Featured Pieces</h2>
          </div>
          <Link to="/shop" className="btn-outline text-sm hidden sm:flex items-center gap-2">
            View All <ArrowRight size={14} />
          </Link>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
          {loading
            ? Array(4).fill(0).map((_, i) => <ProductCardSkeleton key={i} />)
            : products.slice(0, 8).map((p) => <ProductCard key={p.id} product={p} />)
          }
        </div>

        <div className="text-center mt-10 sm:hidden">
          <Link to="/shop" className="btn-outline inline-flex items-center gap-2">
            View All Products <ArrowRight size={14} />
          </Link>
        </div>
      </section>

      {/* Offers Banner */}
      <section className="bg-brand mx-4 sm:mx-6 md:mx-auto max-w-7xl rounded-3xl mb-20 overflow-hidden">
        <div className="relative px-8 md:px-16 py-16 flex flex-col md:flex-row items-center justify-between gap-8">
          <div className="absolute inset-0 opacity-5">
            <div className="absolute top-0 right-0 w-64 h-64 rounded-full bg-brand-accent transform translate-x-1/2 -translate-y-1/2" />
            <div className="absolute bottom-0 left-0 w-48 h-48 rounded-full bg-brand-soft transform -translate-x-1/2 translate-y-1/2" />
          </div>
          <div className="relative z-10 text-center md:text-left">
            <p className="text-brand-accent text-sm font-mono tracking-widest uppercase mb-2">Limited Time</p>
            <h2 className="font-display text-3xl md:text-4xl font-medium text-white mb-3">
              Summer Sale — Up to <span className="text-brand-accent">40% Off</span>
            </h2>
            <p className="text-stone-400 text-sm max-w-sm">
              Free shipping on orders above ₹999. Use code <span className="text-white font-mono font-medium">SUMMER40</span>
            </p>
          </div>
          <div className="relative z-10 flex flex-col sm:flex-row gap-3 shrink-0">
            <Link to="/shop?sale=true" className="btn-accent whitespace-nowrap">
              Shop the Sale
            </Link>
            <Link to="/shop" className="border border-white/30 text-white px-6 py-3 rounded-full text-sm font-medium hover:bg-white/10 transition-colors whitespace-nowrap">
              Browse All
            </Link>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pb-20">
        <div className="text-center mb-10">
          <h2 className="section-title">What Our Customers Say</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            { name: "Priya S.", text: "The quality is outstanding! The fabric feels premium and the fit is perfect. Will definitely buy again.", rating: 5 },
            { name: "Rahul M.", text: "Fast delivery, great packaging and the clothes look exactly like the photos. Very happy with my purchase!", rating: 5 },
            { name: "Anita K.", text: "Love the ethnic wear collection. The embroidery work is beautiful and authentic. Highly recommend!", rating: 4 },
          ].map((r, i) => (
            <div key={i} className="card p-6">
              <div className="flex gap-0.5 mb-3">
                {Array(r.rating).fill(0).map((_, j) => (
                  <Star key={j} size={14} className="fill-amber-400 text-amber-400" />
                ))}
              </div>
              <p className="text-stone-600 text-sm leading-relaxed italic">"{r.text}"</p>
              <p className="mt-4 font-medium text-sm text-brand">{r.name}</p>
            </div>
          ))}
        </div>
      </section>
    </Layout>
  );
}
