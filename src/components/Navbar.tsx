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
        <div className="lg:hidden absolute top-full left-0 w-full h-screen bg-white/90 shadow-xl backdrop-blur-2xl border-t border-white/60 py-4 px-6 flex flex-col gap-2 animate-fade-in pb-32">
          {navLinks.map((link) => (
            <a
              key={link.name}
              href={link.href}
              onClick={() => setMobileMenuOpen(false)}
              className="text-base font-medium text-charcoal py-3 border-b border-gray-50"
            >
              {link.name}
            </a>
          ))}
          <a
            href="#products"
            onClick={() => setMobileMenuOpen(false)}
            className="bg-[#25D366] text-white text-center font-bold px-6 py-4 rounded-xl shadow-lg shadow-[#25D366]/20 flex items-center justify-center gap-2"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
              <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51a12.8 12.8 0 0 0-.57-.01c-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413Z" />
            </svg>
            Order on WhatsApp
          </a>
        </div>
      )}
    </header>
  );
}
