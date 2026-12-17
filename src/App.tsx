import { useState, useEffect, useCallback } from "react";
import Navbar from "./components/Navbar";
import Hero from "./components/Hero";
import About from "./components/About";
import Products from "./components/Products";
import QualityPromise from "./components/QualityPromise";
import Testimonials from "./components/Testimonials";
import ContactBanner from "./components/ContactBanner";
import Footer from "./components/Footer";
import CartDrawer from "./components/CartDrawer";
import { CartProvider, useCart } from "./context/CartContext";
import BannerCarousel from "./components/BannerCarousel";
import BirthdayOffer from "./components/BirthdayOffer";
import { supabase } from "@/lib/supabase";


function FloatingCart() {
  const { count } = useCart();
  const [open, setOpen] = useState(false);

  return (
    <>
      {count > 0 && <button
        onClick={() => setOpen(true)}
        aria-label={`Open cart, ${count} ${count === 1 ? "item" : "items"}`}
        className="fixed bottom-[max(1rem,env(safe-area-inset-bottom))] right-4 z-30 flex h-14 w-14 items-center justify-center rounded-full bg-charcoal text-white shadow-2xl shadow-charcoal/30 transition-colors duration-200 hover:bg-charcoal-light focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-crimson-700"
      >
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
          <path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4zM3 6h18M16 10a4 4 0 01-8 0" />
        </svg>
        {count > 0 && (
          <span className="absolute -top-1 -right-1 w-5 h-5 bg-crimson-700 text-white text-[0.6rem] font-bold rounded-full flex items-center justify-center">
            {count > 9 ? "9+" : count}
          </span>
        )}
      </button>}
      <CartDrawer open={open} onClose={() => setOpen(false)} />
    </>
  );
}

export default function App() {
  const [bannerImages, setBannerImages] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [startupIntroVisible, setStartupIntroVisible] = useState(true);

  const finishIntro = useCallback(() => setStartupIntroVisible(false), []);

  useEffect(() => {
    if (!startupIntroVisible) return;
    const fallback = window.setTimeout(() => setStartupIntroVisible(false), 6000);
    return () => window.clearTimeout(fallback);
  }, [startupIntroVisible]);

  useEffect(() => {
    const controller = new AbortController();
    async function fetchBanners() {
      try {
        const { data, error } = await supabase
          .from("banners")
          .select("image_url")
          .neq("display_order", -1)
          .order("display_order", { ascending: true })
          .abortSignal(controller.signal);

        if (controller.signal.aborted) return;
        if (error) {
          console.error("Error fetching banners:", error);
          setBannerImages([]);
        } else if (data && data.length > 0) {
          setBannerImages(data.map(b => b.image_url).filter(Boolean));
        } else {
          setBannerImages([]);
        }
      } catch (err) {
        if (controller.signal.aborted) return;
        console.error("Unexpected error:", err);
        setBannerImages([]);
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }

    fetchBanners();
    return () => controller.abort();
  }, []);

  return (
    <CartProvider>
      <a href="#main-content" className="sr-only z-[100] rounded-lg bg-white px-4 py-3 text-charcoal focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-crimson-700">Skip to content</a>
      <Navbar />
      <main id="main-content" tabIndex={-1}>
        {/* Always render the banner component – it handles loading, empty, and carousel states */}
        <BannerCarousel images={bannerImages} loading={loading} introVisible={startupIntroVisible} onReady={finishIntro} />
        <Hero />
        <Products />
        <About />
        <QualityPromise />
        <Testimonials />
        <ContactBanner />
      </main>
      <Footer />
      <FloatingCart />
      <BirthdayOffer />
      <div
        role="status"
        aria-live="polite"
        aria-hidden={!startupIntroVisible}
        className={`fixed inset-0 z-[100] grid place-items-center bg-[#eee5d9] transition-opacity duration-200 ${startupIntroVisible ? "opacity-100" : "pointer-events-none opacity-0"}`}
      >
        <div className="flex flex-col items-center px-6 text-center">
          <img src="/images/logo.webp" alt="Paprish Foods" className="startup-logo h-28 w-auto object-contain sm:h-36" />
          <span className="sr-only">Loading Paprish Foods</span>
          <span aria-hidden="true" className="mt-4 h-[2px] w-24 overflow-hidden rounded-full bg-white/70">
            <span className={startupIntroVisible ? "startup-loading-bar block h-full w-1/2 rounded-full bg-crimson-700" : "hidden"} />
          </span>
        </div>
      </div>
    </CartProvider>
  );
}
