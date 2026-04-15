import { useState, useEffect, useMemo } from "react";
import { useSearchParams } from "react-router-dom";
import { Search, SlidersHorizontal, X, ChevronDown } from "lucide-react";
import { getProducts } from "../lib/supabase";
import { ProductCard, ProductCardSkeleton } from "../components/ui";
import Layout from "../components/layout/Layout";

const SIZES = ["XS", "S", "M", "L", "XL", "XXL", "2Y", "4Y", "6Y", "8Y", "28", "30", "32", "34", "36"];
const PRICE_RANGES = [
  { label: "Under ₹999", min: 0, max: 999 },
  { label: "₹999 – ₹1,999", min: 999, max: 1999 },
  { label: "₹2,000 – ₹3,000", min: 2000, max: 3000 },
  { label: "Above ₹3,000", min: 3000, max: Infinity },
];

export default function ShopPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [loading, setLoading] = useState(true);
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState(searchParams.get("search") || "");
  const [category, setCategory] = useState(searchParams.get("category") || "all");
  const [selectedSizes, setSelectedSizes] = useState([]);
  const [priceRange, setPriceRange] = useState(null);
  const [sortBy, setSortBy] = useState("featured");
  const [filtersOpen, setFiltersOpen] = useState(false);

  useEffect(() => {
    const fetchProducts = async () => {
      const { data } = await getProducts();
      if (data) setProducts(data);
      setLoading(false);
    };
    fetchProducts();
  }, []);

  useEffect(() => {
    const cat = searchParams.get("category");
    if (cat) setCategory(cat);
  }, [searchParams]);

  const filtered = useMemo(() => {
    let result = [...products];
    if (search) result = result.filter(p => p.name.toLowerCase().includes(search.toLowerCase()) || p.description?.toLowerCase().includes(search.toLowerCase()));
    if (category !== "all") result = result.filter(p => p.category === category);
    if (priceRange) result = result.filter(p => p.price >= priceRange.min && p.price <= priceRange.max);
    if (selectedSizes.length > 0) result = result.filter(p => p.sizes?.some(s => selectedSizes.includes(s)));
    switch (sortBy) {
      case "price-asc": result.sort((a, b) => a.price - b.price); break;
      case "price-desc": result.sort((a, b) => b.price - a.price); break;
      case "rating": result.sort((a, b) => (b.rating || 0) - (a.rating || 0)); break;
      case "newest": result.sort((a, b) => b.id - a.id); break;
      default: result.sort((a, b) => (b.featured ? 1 : 0) - (a.featured ? 1 : 0)); break;
    }
    return result;
  }, [products, search, category, priceRange, selectedSizes, sortBy]);

  const toggleSize = (size) => {
    setSelectedSizes(prev => prev.includes(size) ? prev.filter(s => s !== size) : [...prev, size]);
  };

  const clearFilters = () => {
    setSearch(""); setCategory("all"); setSelectedSizes([]); setPriceRange(null); setSortBy("featured");
    setSearchParams({});
  };

  const hasFilters = search || category !== "all" || selectedSizes.length > 0 || priceRange;

  const FilterPanel = () => (
    <div className="space-y-6">
      {/* Category */}
      <div>
        <h3 className="text-xs tracking-widest uppercase font-mono text-stone-400 mb-3">Category</h3>
        <div className="space-y-1.5">
          {["all", "men", "women", "kids"].map(cat => (
            <button
              key={cat}
              onClick={() => setCategory(cat)}
              className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors capitalize ${
                category === cat ? "bg-brand text-white" : "text-stone-600 hover:bg-cream-100"
              }`}
            >
              {cat === "all" ? "All Categories" : cat}
            </button>
          ))}
        </div>
      </div>

      {/* Price */}
      <div>
        <h3 className="text-xs tracking-widest uppercase font-mono text-stone-400 mb-3">Price Range</h3>
        <div className="space-y-1.5">
          {PRICE_RANGES.map((range, i) => (
            <button
              key={i}
              onClick={() => setPriceRange(priceRange?.label === range.label ? null : range)}
              className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors ${
                priceRange?.label === range.label ? "bg-brand text-white" : "text-stone-600 hover:bg-cream-100"
              }`}
            >
              {range.label}
            </button>
          ))}
        </div>
      </div>

      {/* Size */}
      <div>
        <h3 className="text-xs tracking-widest uppercase font-mono text-stone-400 mb-3">Size</h3>
        <div className="flex flex-wrap gap-2">
          {SIZES.map(size => (
            <button
              key={size}
              onClick={() => toggleSize(size)}
              className={`w-10 h-10 text-xs font-medium rounded-lg border transition-colors ${
                selectedSizes.includes(size)
                  ? "border-brand bg-brand text-white"
                  : "border-stone-200 text-stone-600 hover:border-brand"
              }`}
            >
              {size}
            </button>
          ))}
        </div>
      </div>

      {hasFilters && (
        <button onClick={clearFilters} className="w-full text-sm text-red-400 hover:text-red-600 py-2 flex items-center justify-center gap-1.5">
          <X size={14} /> Clear All Filters
        </button>
      )}
    </div>
  );

  return (
    <Layout>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
        {/* Header */}
        <div className="mb-8">
          <h1 className="font-display text-3xl font-medium text-brand">Shop</h1>
          <p className="text-stone-400 text-sm mt-1">
            {loading ? "Loading..." : `${filtered.length} product${filtered.length !== 1 ? "s" : ""} found`}
          </p>
        </div>

        {/* Search + Sort bar */}
        <div className="flex gap-3 mb-8">
          <div className="flex-1 relative">
            <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-stone-400" />
            <input
              type="text"
              placeholder="Search products..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="input-field pl-10"
            />
            {search && (
              <button onClick={() => setSearch("")} className="absolute right-3 top-1/2 -translate-y-1/2">
                <X size={14} className="text-stone-400" />
              </button>
            )}
          </div>

          <button
            onClick={() => setFiltersOpen(!filtersOpen)}
            className={`lg:hidden flex items-center gap-2 px-4 py-3 rounded-xl border text-sm font-medium transition-colors ${
              hasFilters ? "border-brand bg-brand text-white" : "border-stone-200 text-stone-600"
            }`}
          >
            <SlidersHorizontal size={15} />
            <span className="hidden sm:inline">Filters</span>
            {hasFilters && <span className="w-2 h-2 rounded-full bg-brand-accent" />}
          </button>

          <div className="relative">
            <select
              value={sortBy}
              onChange={e => setSortBy(e.target.value)}
              className="input-field w-auto pr-10 appearance-none cursor-pointer text-sm"
            >
              <option value="featured">Featured</option>
              <option value="newest">Newest</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="rating">Top Rated</option>
            </select>
            <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 pointer-events-none" />
          </div>
        </div>

        <div className="flex gap-8">
          {/* Desktop Filters */}
          <aside className="hidden lg:block w-56 shrink-0">
            <FilterPanel />
          </aside>

          {/* Mobile Filters Drawer */}
          {filtersOpen && (
            <div className="lg:hidden fixed inset-0 z-40 flex">
              <div className="absolute inset-0 bg-black/40" onClick={() => setFiltersOpen(false)} />
              <div className="relative ml-auto w-72 bg-white h-full overflow-y-auto p-6">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="font-display text-lg font-medium">Filters</h2>
                  <button onClick={() => setFiltersOpen(false)}><X size={18} /></button>
                </div>
                <FilterPanel />
              </div>
            </div>
          )}

          {/* Grid */}
          <div className="flex-1 min-w-0">
            {loading ? (
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4 md:gap-6">
                {Array(6).fill(0).map((_, i) => <ProductCardSkeleton key={i} />)}
              </div>
            ) : filtered.length === 0 ? (
              <div className="text-center py-20">
                <p className="font-display text-xl text-stone-400">No products found</p>
                <p className="text-stone-400 text-sm mt-2">Try adjusting your filters or search term</p>
                <button onClick={clearFilters} className="btn-outline mt-4 text-sm">Clear Filters</button>
              </div>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4 md:gap-6">
                {filtered.map(p => <ProductCard key={p.id} product={p} />)}
              </div>
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
}
