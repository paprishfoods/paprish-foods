import { useState, useEffect, useRef } from "react";
import ScrollReveal from "./ScrollReveal";
import { supabase } from "@/lib/supabase";
import { CATEGORIES, normalizeProductCategory, type Product } from "@/types/product";
import { useCart } from "@/context/CartContext";

const PLACEHOLDER = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='400' height='300' viewBox='0 0 400 300'%3E%3Crect fill='%23f2dbb8' width='400' height='300'/%3E%3Ctext fill='%23c4853d' font-family='serif' font-size='18' x='50%25' y='50%25' text-anchor='middle' dy='.3em'%3ENo Image%3C/text%3E%3C/svg%3E";

const allCategories = [{ id: "all", label: "All Products" }, ...CATEGORIES];

export default function Products() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [activeCategory, setActiveCategory] = useState("all");
  const [showAll, setShowAll] = useState(false);
  const [expandedDescriptionId, setExpandedDescriptionId] = useState<string | null>(null);
  const { addToCart } = useCart();

  // Toast state and handler
  const [toast, setToast] = useState<string | null>(null);
  const [addedProductId, setAddedProductId] = useState<string | null>(null);
  const toastTimer = useRef<number | null>(null);
  function handleAddToCart(product: Product, e: React.MouseEvent) {
    e.stopPropagation();
    addToCart(product);
    setToast(`${product.name} added to your cart.`);
    setAddedProductId(product.id);
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => {
      setToast(null);
      setAddedProductId(null);
    }, 1800);
  }

  useEffect(() => {
    let cancelled = false;
    async function fetchProducts() {
      const { data, error } = await supabase
        .from("products")
        .select("*")
        .order("display_order", { ascending: true });

      if (cancelled) return;
      if (error) {
        setLoadError(true);
      } else if (data) {
        setProducts((data as Product[]).map(normalizeProductCategory));
      }
      setLoading(false);
    }
    fetchProducts().catch(() => {
      if (!cancelled) {
        setLoadError(true);
        setLoading(false);
      }
    });
    return () => {
      cancelled = true;
      if (toastTimer.current) window.clearTimeout(toastTimer.current);
    };
  }, []);

  async function retryLoad() {
    setLoading(true);
    setLoadError(false);
    try {
      const { data, error } = await supabase.from("products").select("*").order("display_order", { ascending: true });
      if (error || !data) setLoadError(true);
      else setProducts((data as Product[]).map(normalizeProductCategory));
    } catch {
      setLoadError(true);
    } finally {
      setLoading(false);
    }
  }

  const filtered = activeCategory === "all"
    ? products
    : products.filter((p) => p.category === activeCategory);

  const MOBILE_LIMIT = 4;
  const hasMore = filtered.length > MOBILE_LIMIT;

  return (
    <section id="products" tabIndex={-1} className="spice-paper py-24 lg:py-32 bg-parchment relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10">
        {/* Header */}
        <ScrollReveal>
          <div className="text-center mb-16 lg:mb-20">
            <div className="inline-flex items-center gap-3 mb-5">
              <span className="accent-line" />
              <span className="text-xs font-semibold tracking-[0.2em] uppercase text-crimson-700">
                Our Range
              </span>
              <span className="accent-line" />
            </div>
            <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold text-charcoal leading-[1.15] tracking-tight mb-4">
              Handpicked for your<br />
              <span className="text-crimson-700">kitchen.</span>
            </h2>
            <p className="text-charcoal-muted/60 max-w-lg mx-auto text-base">
              Every product in our catalogue is sourced with intention and packed with care — because your family deserves nothing less.
            </p>
          </div>
        </ScrollReveal>

        {/* Category Filter - UPDATED TO HORIZONTAL SCROLL */}
        <ScrollReveal>
          <div role="group" aria-label="Filter products by category" className="flex overflow-x-auto flex-nowrap items-center justify-start lg:justify-center gap-3 mb-10 sm:mb-14 pb-4 -mx-4 px-4 sm:-mx-6 sm:px-6 lg:mx-0 lg:px-0 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
            {allCategories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                aria-pressed={activeCategory === cat.id}
                onClick={() => setActiveCategory(cat.id)}
                className={`min-h-11 shrink-0 whitespace-nowrap rounded-full px-5 py-2.5 text-sm font-medium transition-colors duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-crimson-700 ${activeCategory === cat.id
                    ? "bg-crimson-700 text-white shadow-lg shadow-crimson-700/20"
                    : "bg-white text-charcoal-muted/70 hover:text-charcoal hover:bg-white/80 border border-charcoal/5"
                  }`}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </ScrollReveal>

        {/* Loading State */}
        {loading && (
          <div aria-busy="true" aria-label="Loading products" className="grid grid-cols-2 gap-3 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3 xl:grid-cols-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="bg-white rounded-2xl overflow-hidden border border-charcoal/5 animate-pulse">
                <div className="aspect-[4/3] bg-paprish-100" />
                <div className="p-5 space-y-3">
                  <div className="h-4 bg-paprish-100 rounded w-3/4" />
                  <div className="h-3 bg-paprish-100 rounded w-full" />
                  <div className="h-3 bg-paprish-100 rounded w-1/2" />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Products Grid */}
        {!loading && (
          <>
            {loadError ? (
              <div role="status" className="mx-auto max-w-md py-20 text-center">
                <p className="mb-2 font-serif text-2xl text-charcoal">Products didn’t load</p>
                <p className="mb-6 text-sm leading-relaxed text-charcoal-muted/70">Check your connection and try again.</p>
                <button type="button" onClick={retryLoad} className="min-h-11 rounded-full bg-crimson-700 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-crimson-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-crimson-700">Try again</button>
              </div>
            ) : filtered.length === 0 ? (
              <div className="py-24 text-center text-charcoal-muted/70">
                <p className="mb-2 font-serif text-2xl text-charcoal">No products in this category</p>
                <p className="text-sm">Choose another category to see more of our range.</p>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3 xl:grid-cols-4">
                  {filtered.map((product, i) => (
                    <ScrollReveal
                      key={product.id}
                      delay={i * 60}
                      className={`${!showAll && i >= MOBILE_LIMIT ? "hidden sm:block" : ""}`}
                    >
                      <div
                        className="group relative flex h-full flex-col overflow-hidden rounded-xl border border-charcoal/5 bg-white transition-shadow duration-200 hover:shadow-lg sm:rounded-2xl"
                      >
                        {/* Image */}
                        <div className="aspect-[4/3] overflow-hidden bg-paprish-100/50 shrink-0 relative">
                          <img
                            src={product.image_url || PLACEHOLDER}
                            alt={product.name}
                            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                            width="400"
                            height="300"
                            loading="lazy"
                            onError={(e) => { e.currentTarget.src = PLACEHOLDER; }}
                          />
                        </div>

                        {/* Content */}
                        <div className="p-3 sm:p-5 flex flex-col flex-1">
                          {product.featured && (
                            <div className="product-card-ribbon">Bestseller</div>
                          )}

                          <h3 className="mb-1 line-clamp-2 font-serif text-sm font-semibold leading-snug text-charcoal sm:text-base">
                            {product.name}
                          </h3>
                          {product.description && (
                            <>
                              <p className={`mb-1 text-xs leading-relaxed text-charcoal-muted/75 sm:text-sm ${expandedDescriptionId === product.id ? "" : "line-clamp-2"}`}>
                                {product.description}
                              </p>
                              {product.description.trim().length > 110 && (
                                <button
                                  type="button"
                                  aria-expanded={expandedDescriptionId === product.id}
                                  onClick={() => setExpandedDescriptionId((current) => current === product.id ? null : product.id)}
                                  className="mb-3 inline-flex min-h-11 w-fit items-center gap-1 py-2 text-xs font-semibold text-crimson-700 transition-colors hover:text-crimson-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-crimson-700"
                                >
                                  {expandedDescriptionId === product.id ? "View less" : "View more"}
                                  <svg className={`h-3.5 w-3.5 transition-transform ${expandedDescriptionId === product.id ? "rotate-180" : ""}`} viewBox="0 0 20 20" fill="none" aria-hidden="true">
                                    <path d="m5 7.5 5 5 5-5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
                                  </svg>
                                </button>
                              )}
                            </>
                          )}

                          {/* Moved mt-auto here to push both price and button to the exact bottom */}
                          <div className="pt-2 sm:pt-3 border-t border-charcoal/5 flex items-center justify-between mt-auto mb-2 sm:mb-0">
                            <span className="mr-1 truncate font-sans text-xs font-bold tracking-wide text-crimson-700">
                              {product.weight}
                            </span>
                            {product.price && (
                                <span className="shrink-0 font-sans text-sm font-bold text-charcoal sm:text-base">
                                ₹{product.price}
                              </span>
                            )}
                          </div>

                          <button
                            type="button"
                            onClick={(e) => handleAddToCart(product, e)}
                            className={`min-h-11 w-full rounded-lg py-2.5 text-sm font-semibold text-white transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-crimson-700 ${addedProductId === product.id ? "bg-paprish-800" : "bg-crimson-700 hover:bg-crimson-800"}`}
                          >
                            {addedProductId === product.id ? "Added to cart" : "Add to cart"}
                          </button>
                        </div>
                      </div>
                    </ScrollReveal>
                  ))}
                </div>

                {/* See All / Show Less — mobile only */}
                {hasMore && (
                  <div className="mt-8 flex justify-center sm:hidden">
                    <button
                      type="button"
                      aria-expanded={showAll}
                      onClick={() => setShowAll(!showAll)}
                      className="flex min-h-11 items-center gap-2 rounded-full border border-charcoal/10 bg-white px-8 py-3 text-sm font-semibold text-charcoal shadow-sm transition-colors hover:bg-paprish-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-crimson-700"
                    >
                      {showAll ? (
                        <>Show Less <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 15l-6-6-6 6" /></svg></>
                      ) : (
                        <>See All {filtered.length} Products <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M6 9l6 6 6-6" /></svg></>
                      )}
                    </button>
                  </div>
                )}
              </>
            )}
          </>
        )}
      </div>
      {/* Toast Popup */}
      <p role="status" aria-live="polite" className="sr-only">{toast}</p>
    </section>
  );
}
