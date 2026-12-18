import { Fragment, useState, useEffect, useLayoutEffect, useRef } from "react";
import ScrollReveal from "./ScrollReveal";
import { supabase } from "@/lib/supabase";
import { CATEGORIES, normalizeProductCategory, type Product } from "@/types/product";
import { useCart } from "@/context/CartContext";

const PLACEHOLDER = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='400' height='300' viewBox='0 0 400 300'%3E%3Crect fill='%23f2dbb8' width='400' height='300'/%3E%3Ctext fill='%23c4853d' font-family='serif' font-size='18' x='50%25' y='50%25' text-anchor='middle' dy='.3em'%3ENo Image%3C/text%3E%3C/svg%3E";

const allCategories = [{ id: "all", label: "All Products" }, ...CATEGORIES];
const categoryRank = new Map(CATEGORIES.map((category, index) => [category.id, index]));
const categoryLabels = new Map(CATEGORIES.map((category) => [category.id, category.label]));

function sortByCategory(products: Product[]) {
  return [...products].sort((a, b) => {
    const rankDifference =
      (categoryRank.get(a.category) ?? CATEGORIES.length) -
      (categoryRank.get(b.category) ?? CATEGORIES.length);
    if (rankDifference !== 0) return rankDifference;
    if (a.display_order !== b.display_order) return a.display_order - b.display_order;
    return a.name.localeCompare(b.name);
  });
}

export default function Products() {
  const productsSectionRef = useRef<HTMLElement>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [activeCategory, setActiveCategory] = useState("all");
  const [showAll, setShowAll] = useState(false);
  const [expandedDescriptionIds, setExpandedDescriptionIds] = useState<Set<string>>(() => new Set());
  const pendingScrollAnchor = useRef<{ element: HTMLButtonElement; top: number } | null>(null);
  const pendingCollapseScroll = useRef(false);
  const pendingExpandUnlock = useRef(false);
  const anchorRestoreTimer = useRef<number | null>(null);
  const savedScrollBehavior = useRef<string | null>(null);
  const { addToCart } = useCart();

  // Toast state and handler
  const [toast, setToast] = useState<string | null>(null);
  const [orderHintVisible, setOrderHintVisible] = useState(false);
  const [addedProductId, setAddedProductId] = useState<string | null>(null);
  const toastTimer = useRef<number | null>(null);

  function suppressOverflowAnchor() {
    if (anchorRestoreTimer.current !== null) {
      window.cancelAnimationFrame(anchorRestoreTimer.current);
      anchorRestoreTimer.current = null;
    }
    document.documentElement.style.overflowAnchor = "none";
  }

  function restoreRootScrollStyles() {
    const root = document.documentElement;
    if (savedScrollBehavior.current !== null) {
      root.style.scrollBehavior = savedScrollBehavior.current;
      savedScrollBehavior.current = null;
    }
    root.style.overflowAnchor = "";
  }

  function captureButtonAnchor(element: HTMLButtonElement) {
    suppressOverflowAnchor();
    pendingScrollAnchor.current = { element, top: element.getBoundingClientRect().top };
  }

  useLayoutEffect(() => {
    const anchor = pendingScrollAnchor.current;
    if (!anchor) return;
    pendingScrollAnchor.current = null;

    const root = document.documentElement;
    const delta = anchor.element.getBoundingClientRect().top - anchor.top;
    if (Math.abs(delta) > 1) {
      if (savedScrollBehavior.current === null) {
        savedScrollBehavior.current = root.style.scrollBehavior;
      }
      root.style.scrollBehavior = "auto";
      window.scrollTo(window.scrollX, window.scrollY + delta);
    }

    anchorRestoreTimer.current = window.requestAnimationFrame(() => {
      if (savedScrollBehavior.current !== null) {
        root.style.scrollBehavior = savedScrollBehavior.current;
        savedScrollBehavior.current = null;
      }
      anchorRestoreTimer.current = window.requestAnimationFrame(() => {
        root.style.overflowAnchor = "";
        anchorRestoreTimer.current = null;
      });
    });
  }, [expandedDescriptionIds, showAll]);

  useLayoutEffect(() => {
    if (!showAll || !pendingExpandUnlock.current) return;
    pendingExpandUnlock.current = false;
    const frame = window.requestAnimationFrame(() => {
      anchorRestoreTimer.current = window.requestAnimationFrame(() => {
        restoreRootScrollStyles();
        anchorRestoreTimer.current = null;
      });
    });
    return () => window.cancelAnimationFrame(frame);
  }, [showAll]);

  useEffect(() => {
    if (showAll || !pendingCollapseScroll.current) return;
    pendingCollapseScroll.current = false;
    const frame = window.requestAnimationFrame(() => {
      restoreRootScrollStyles();
      productsSectionRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
    return () => window.cancelAnimationFrame(frame);
  }, [showAll]);
  function handleAddToCart(product: Product, e: React.MouseEvent) {
    e.stopPropagation();
    addToCart(product);
    setToast(`${product.name} added to your cart.`);
    setAddedProductId(product.id);
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => {
      setToast(null);
      setAddedProductId(null);
    }, 500);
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
    fetchProducts()
      .catch(() => {
        if (!cancelled) {
          setLoadError(true);
          setLoading(false);
        }
      });
    return () => {
      cancelled = true;
      if (toastTimer.current) window.clearTimeout(toastTimer.current);
      if (anchorRestoreTimer.current !== null) window.cancelAnimationFrame(anchorRestoreTimer.current);
      restoreRootScrollStyles();
    };
  }, []);

  useEffect(() => {
    const showOrderHint = () => {
      setOrderHintVisible(true);
      window.setTimeout(() => setOrderHintVisible(false), 3200);
    };
    window.addEventListener("show-product-order-hint", showOrderHint);
    return () => window.removeEventListener("show-product-order-hint", showOrderHint);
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

  const filtered = sortByCategory(
    activeCategory === "all"
      ? products
      : products.filter((p) => p.category === activeCategory)
  );

  const MOBILE_LIMIT = 4;
  const hasMore = filtered.length > MOBILE_LIMIT;

  return (
    <section ref={productsSectionRef} id="products" tabIndex={-1} className="leaf-ornament leaf-ornament--left-bottom relative py-24 lg:py-32">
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
              <div key={i} className="overflow-hidden rounded-2xl border border-white/60 bg-white/55 backdrop-blur-xl animate-pulse">
                <div className="m-2 aspect-square rounded-xl bg-paprish-100/70 sm:m-3 sm:rounded-2xl" />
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
                    <Fragment key={product.id}>
                    <div className={!showAll && i >= MOBILE_LIMIT ? "hidden sm:block" : ""}>
                      <div className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-white/70 bg-white/90 shadow-[0_8px_28px_rgba(72,48,25,0.07)] sm:bg-white/60 sm:backdrop-blur-lg sm:backdrop-saturate-125 transition-[background-color,border-color,box-shadow] duration-200 sm:hover:-translate-y-0.5 hover:border-white/85 hover:bg-white/70 hover:shadow-[0_14px_32px_rgba(72,48,25,0.11)] sm:rounded-[1.5rem]">
                        <span aria-hidden="true" className="pointer-events-none absolute inset-[7px] z-10 rounded-[1.1rem] border border-white/55 sm:rounded-[1.2rem]" />
                        {/* Image */}
                        <div className="relative m-2 aspect-square shrink-0 overflow-hidden rounded-xl border border-white/70 bg-[radial-gradient(ellipse_at_50%_35%,rgba(255,255,255,0.96),rgba(250,241,224,0.72)_70%)] shadow-[inset_0_1px_0_rgba(255,255,255,0.65)] sm:m-3 sm:rounded-2xl">
                          {product.featured && (
                            <span className="absolute left-3 top-3 z-[2] rounded-full border border-paprish-200/70 bg-white/90 px-2.5 py-1 text-[0.58rem] font-semibold uppercase tracking-[0.13em] text-paprish-800 shadow-sm backdrop-blur-sm sm:left-4 sm:top-4">
                              Bestseller
                            </span>
                          )}
                          <img
                            src={product.image_url || PLACEHOLDER}
                            alt={product.name}
                            className="h-full w-full rounded-xl object-cover object-center transition-transform duration-500 group-hover:scale-[1.04] sm:rounded-2xl"
                            width="400"
                            height="300"
                            loading={i < MOBILE_LIMIT ? "eager" : "lazy"}
                            fetchPriority={i < MOBILE_LIMIT ? "auto" : "low"}
                            decoding="async"
                            onError={(e) => { e.currentTarget.src = PLACEHOLDER; }}
                          />
                        </div>

                        {/* Content */}
                        <div className="flex flex-1 flex-col p-3.5 sm:p-5">
                          <span className="mb-1.5 text-[0.58rem] font-semibold uppercase tracking-[0.14em] text-paprish-600 sm:text-[0.62rem]">
                            {categoryLabels.get(product.category) ?? product.category}
                          </span>
                          <h3 className="mb-1.5 line-clamp-2 font-serif text-[0.95rem] font-semibold leading-snug text-charcoal transition-colors duration-300 group-hover:text-crimson-800 sm:text-lg">
                            {product.name}
                          </h3>
                          {product.description && (
                            <>
                              <p id={`product-description-${product.id}`} className={`mb-1 text-xs leading-relaxed text-charcoal-muted/70 sm:text-sm ${expandedDescriptionIds.has(product.id) ? "" : "line-clamp-2"}`}>
                                {product.description}
                              </p>
                              {product.description.trim().length > 110 && (
                                <button
                                  type="button"
                                  aria-controls={`product-description-${product.id}`}
                                  aria-expanded={expandedDescriptionIds.has(product.id)}
                                  onClick={(event) => {
                                    if (window.matchMedia("(max-width: 767px)").matches) {
                                      captureButtonAnchor(event.currentTarget);
                                    }
                                    setExpandedDescriptionIds((current) => {
                                      const next = new Set(current);
                                      if (next.has(product.id)) next.delete(product.id);
                                      else next.add(product.id);
                                      return next;
                                    });
                                  }}
                                  className="mb-3 inline-flex min-h-11 w-fit items-center gap-1 py-2 text-xs font-semibold text-crimson-700 transition-colors hover:text-crimson-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-crimson-700"
                                >
                                  {expandedDescriptionIds.has(product.id) ? "View less" : "View more"}
                                  <svg className={`h-3.5 w-3.5 transition-transform ${expandedDescriptionIds.has(product.id) ? "rotate-180" : ""}`} viewBox="0 0 20 20" fill="none" aria-hidden="true">
                                    <path d="m5 7.5 5 5 5-5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
                                  </svg>
                                </button>
                              )}
                            </>
                          )}

                          <div className="mt-auto mb-3 flex items-end justify-between gap-2 border-t border-paprish-200/60 pt-3">
                            <span className="inline-flex max-w-[55%] items-center truncate rounded-full bg-paprish-100/80 px-2.5 py-1 font-sans text-[0.6rem] font-semibold uppercase tracking-[0.1em] text-paprish-800 ring-1 ring-inset ring-paprish-200/70">
                              {product.weight}
                            </span>
                            {product.price && (
                              <span className="shrink-0 font-sans text-base font-bold tracking-tight text-charcoal sm:text-lg">
                                ₹{product.price}
                              </span>
                            )}
                          </div>

                          <button
                            type="button"
                            onClick={(e) => handleAddToCart(product, e)}
                            className={`flex min-h-10 w-full items-center justify-center gap-2 rounded-full border py-2 text-xs font-semibold shadow-sm transition-all duration-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-crimson-700 sm:text-sm ${addedProductId === product.id ? "border-crimson-700 bg-crimson-700 text-white" : "border-paprish-300 bg-paprish-50 text-crimson-800 hover:border-crimson-700 hover:bg-crimson-700 hover:text-white hover:shadow-[0_6px_16px_rgba(221,31,31,0.18)]"}`}
                          >
                            {addedProductId === product.id ? (
                              <><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m5 12 4 4L19 6" /></svg>Added to cart</>
                            ) : (
                              <><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg>Add to cart</>
                            )}
                          </button>
                        </div>
                      </div>
                    </div>
                    </Fragment>
                  ))}
                </div>
                    {hasMore && (
                      <div className="mt-8 flex justify-center sm:hidden">
                        <button
                          type="button"
                          aria-expanded={showAll}
                          onClick={() => {
                            if (showAll) {
                              suppressOverflowAnchor();
                              pendingCollapseScroll.current = true;
                              setShowAll(false);
                            } else {
                              suppressOverflowAnchor();
                              pendingExpandUnlock.current = true;
                              setShowAll(true);
                            }
                          }}
                          className="flex min-h-11 items-center gap-2 rounded-full border border-charcoal/10 bg-white px-8 py-3 text-sm font-semibold text-charcoal shadow-sm transition-colors hover:bg-paprish-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-crimson-700"
                        >
                          {showAll ? (
                            <>View less products <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 15l-6-6-6 6" /></svg></>
                          ) : (
                            <>View more products <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M6 9l6 6 6-6" /></svg></>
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
      {orderHintVisible && <p role="status" aria-live="polite" className="fixed bottom-6 left-1/2 z-40 w-[min(90vw,24rem)] -translate-x-1/2 rounded-full bg-charcoal px-5 py-3 text-center text-sm font-medium text-white shadow-xl">Select products to place your order on WhatsApp.</p>}
    </section>
  );
}
