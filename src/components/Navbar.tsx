import { useState, useEffect } from "react";

export default function Navbar() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Changes the background from transparent to white when scrolling down
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const closeOnEscape = (event: KeyboardEvent) => { if (event.key === "Escape") setMobileMenuOpen(false); };
    window.addEventListener("keydown", closeOnEscape);
    return () => { document.body.style.overflow = previousOverflow; window.removeEventListener("keydown", closeOnEscape); };
  }, [mobileMenuOpen]);

  // UPDATED: Products is now the second item
  const navLinks = [
    { name: "Home", href: "#home" },
    { name: "Products", href: "#products" },
    { name: "About", href: "#about" },
    { name: "Quality Promise", href: "#quality" },
    { name: "Reviews", href: "#reviews" },
    { name: "Contact", href: "#contact" },
  ];

  return (
    <header
      className={`fixed top-0 inset-x-0 z-50 transition-all duration-500 ${isScrolled || mobileMenuOpen
          ? "border-b border-white/50 bg-white/65 py-2 shadow-[0_4px_24px_-8px_rgba(30,30,30,0.18)] backdrop-blur-2xl backdrop-saturate-150"
          : "border-b border-transparent bg-transparent py-5 lg:py-8"
        }`}
    >
      <div className="mx-auto grid max-w-7xl grid-cols-[auto_1fr_auto] items-center px-6 lg:flex lg:justify-between lg:px-10">
        {/* ─── Mobile Menu Toggle ─── */}
        <button
          type="button"
          aria-label={mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
          aria-expanded={mobileMenuOpen}
          className={`lg:hidden text-charcoal p-2 focus:outline-none transition-all duration-500 ${isScrolled ? "mt-0" : "-mt-4"
            }`}
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
        >
          <svg
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            {mobileMenuOpen ? (
              <path d="M18 6L6 18M6 6l12 12" />
            ) : (
              <path d="M4 6h16M4 12h16M4 18h16" />
            )}
          </svg>
        </button>

        {/* ─── LOGO ─── */}
        <a href="#home" className="flex items-center justify-self-center group lg:justify-self-start">
          <img
            src="/images/logo.png"
            alt="Paprish Foods Logo"
            className={`w-auto object-contain transition-all duration-500 group-hover:scale-105 ${isScrolled || mobileMenuOpen
                ? "h-10 lg:h-16 -mt-1"
                : "h-42 lg:h-[270px] -mt-4"
              }`}
          />
        </a>

        {/* ─── Mobile Offer ─── */}
        <button
          onClick={() => window.dispatchEvent(new CustomEvent("open-birthday-offer"))}
          className={`lg:hidden justify-self-end flex items-center gap-1 text-[0.65rem] font-semibold px-2 py-1 rounded-md border border-crimson-700/60 text-crimson-700 ${isScrolled ? "mt-0" : "-mt-4"}`}
        >
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"/><line x1="7" y1="7" x2="7.01" y2="7"/></svg>
          Offer
        </button>

        {/* ─── Desktop Menu ─── */}
        <nav className={`hidden lg:flex items-center gap-8 ${isScrolled ? "" : "-mt-4"}`}>
          {navLinks.map((link) => (
            <a
              key={link.name}
              href={link.href}
              className="text-sm font-medium text-charcoal/70 hover:text-paprish-600 transition-colors"
            >
              {link.name}
            </a>
          ))}
          <a
            href="#products"
            className="bg-crimson-700 text-white text-sm font-medium px-6 py-2.5 rounded-full hover:bg-crimson-800 transition-all shadow-md shadow-crimson-700/20"
          >
            Order Now
          </a>
          <button
            onClick={() => window.dispatchEvent(new CustomEvent("open-birthday-offer"))}
            className="flex items-center gap-1 text-sm font-semibold px-3 py-1.5 rounded-md border border-crimson-700/60 text-crimson-700 hover:bg-crimson-700/5 transition-colors"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"/><line x1="7" y1="7" x2="7.01" y2="7"/></svg>
            Offer
          </button>
        </nav>

      </div>

      {/* ─── Mobile Dropdown Menu ─── */}
      {mobileMenuOpen && (
        <>
          <button type="button" aria-label="Close navigation menu" onClick={() => setMobileMenuOpen(false)} className="lg:hidden fixed inset-0 z-40 bg-charcoal/20 backdrop-blur-[2px]" />
          <div className="lg:hidden fixed inset-x-3 top-[4.5rem] z-50 max-h-[calc(100dvh-5rem)] overflow-y-auto overscroll-contain rounded-3xl border border-white/70 bg-[#f8f2e9]/95 px-5 pb-5 pt-4 shadow-[0_18px_48px_rgba(30,30,30,0.18)] backdrop-blur-xl animate-fade-in">
            <p className="mb-2 px-1 text-[0.65rem] font-semibold uppercase tracking-[0.18em] text-paprish-700">Explore Paprish</p>
            <nav aria-label="Mobile navigation" className="divide-y divide-paprish-200/65">
              {navLinks.map(link => <a key={link.name} href={link.href} onClick={() => setMobileMenuOpen(false)} className="flex min-h-12 items-center justify-between px-1 text-[0.95rem] font-medium text-charcoal transition-colors hover:text-crimson-700">{link.name}<span aria-hidden="true" className="text-paprish-500">→</span></a>)}
            </nav>
            <a href="https://wa.me/918531934020" target="_blank" rel="noopener noreferrer" onClick={() => setMobileMenuOpen(false)} className="mt-4 flex min-h-12 items-center justify-center rounded-full bg-crimson-700 px-5 text-sm font-semibold text-white">Order on WhatsApp</a>
          </div>
        </>
      )}
    </header>
  );
}
