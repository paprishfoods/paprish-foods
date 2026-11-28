import { useState, useEffect, useRef } from 'react';

interface BannerCarouselProps {
    images: string[];
    loading?: boolean;
}

export default function BannerCarousel({ images, loading = false }: BannerCarouselProps) {
    const [currentIndex, setCurrentIndex] = useState(0);
    const [isPaused, setIsPaused] = useState(false);
    const [autoPlayPaused, setAutoPlayPaused] = useState(false);
    const touchStartX = useRef(0);
    const touchEndX = useRef(0);

    // Auto-slide only if not loading and we have images
    useEffect(() => {
        if (loading || images.length <= 1 || isPaused || autoPlayPaused) return;
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
        const timer = setInterval(() => {
            setCurrentIndex((prev) => (prev + 1) % images.length);
        }, 5000);
        return () => clearInterval(timer);
    }, [images, loading, isPaused, autoPlayPaused]);

    function handleTouchStart(e: React.TouchEvent | React.MouseEvent) {
        setIsPaused(true);
        touchStartX.current = "touches" in e ? e.touches[0].clientX : e.clientX;
    }

    function handleTouchMove(e: React.TouchEvent | React.MouseEvent) {
        touchEndX.current = "touches" in e ? e.touches[0].clientX : e.clientX;
    }

    function handleTouchEnd() {
        const diff = touchStartX.current - touchEndX.current;
        const threshold = 50;
        if (Math.abs(diff) > threshold) {
            if (diff > 0) {
                setCurrentIndex((prev) => (prev + 1) % images.length);
            } else {
                setCurrentIndex((prev) => (prev - 1 + images.length) % images.length);
            }
        }
        setIsPaused(false);
    }

    // Let the visible banner load first, then warm the next slide quietly.
    useEffect(() => {
        if (images.length <= 1) return;
        const nextIndex = (currentIndex + 1) % images.length;
        const timer = window.setTimeout(() => {
            const img = new Image();
            img.fetchPriority = "low";
            img.decoding = "async";
            img.src = images[nextIndex];
        }, 1800);
        return () => window.clearTimeout(timer);
    }, [currentIndex, images]);

    const goToSlide = (index: number) => {
        setCurrentIndex(index);
    };

    // --- Render content based on state ---
    const renderContent = () => {
        if (loading) {
            // Skeleton placeholder – matches the banner dimensions
            return (
                <div className="relative w-full aspect-[4/3] overflow-hidden rounded-[1.5rem] bg-gray-200 shadow-xl shadow-charcoal/10 ring-1 ring-inset ring-paprish-200/50 sm:aspect-video lg:aspect-[2.1/1]">
                    <div className="w-full h-full bg-gradient-to-r from-gray-200 via-gray-300 to-gray-200 animate-pulse" />
                </div>
            );
        }

        if (!images || images.length === 0) {
            // No banners – show a subtle placeholder (still occupies space)
            return (
                <div className="relative flex aspect-[4/3] w-full items-center justify-center overflow-hidden rounded-[1.5rem] bg-gradient-to-br from-cream via-white to-paprish-100 shadow-xl shadow-charcoal/10 ring-1 ring-inset ring-paprish-200/50 sm:aspect-video lg:aspect-[2.1/1]">
                    <span className="rounded-full border border-paprish-200/70 bg-white/80 px-5 py-2 text-paprish-700 font-serif text-sm shadow-sm">Paprish Foods · Made with care</span>
                </div>
            );
        }

        // Actual carousel
        return (
            <div
                className="group relative aspect-[4/3] w-full select-none overflow-hidden rounded-[1.5rem] shadow-[0_22px_55px_rgba(45,33,22,0.14)] ring-1 ring-inset ring-white/50 sm:aspect-video lg:aspect-[2.1/1]"
                onTouchStart={handleTouchStart}
                onTouchMove={handleTouchMove}
                onTouchEnd={handleTouchEnd}
                onMouseDown={handleTouchStart}
                onMouseMove={handleTouchMove}
                onMouseUp={handleTouchEnd}
                onMouseLeave={() => setIsPaused(false)}
            >
                <div
                    className="flex h-full w-full transition-transform duration-700 ease-in-out"
                    style={{ transform: `translateX(-${currentIndex * 100}%)` }}
                >
                    {images.map((src, index) => (
                        <div key={index} className="flex-[0_0_100%] min-w-0 h-full">
                            <img
                                src={src}
                                alt={`Paprish Foods offer banner, slide ${index + 1}`}
                                className="w-full h-full object-cover"
                                loading={index === 0 ? "eager" : "lazy"}
                                decoding="async"
                                fetchPriority={index === 0 ? "high" : "auto"}
                                width="1600"
                                height="900"
                                onError={(e) => {
                                    (e.target as HTMLImageElement).src =
                                        'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="800" height="450" viewBox="0 0 800 450"%3E%3Crect fill="%23fdf6ec" width="800" height="450"/%3E%3Ctext fill="%23c4853d" font-family="serif" font-size="30" x="50%25" y="50%25" text-anchor="middle" dy=".3em"%3ENo Image%3C/text%3E%3C/svg%3E';
                                }}
                            />
                        </div>
                    ))}
                </div>

                <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-[1] bg-gradient-to-t from-charcoal/25 via-transparent to-transparent" />

                {/* Navigation dots – only show if more than 1 image */}
                {images.length > 1 && (
                    <div className="pointer-events-none absolute bottom-4 left-4 z-10 flex justify-start gap-2 sm:bottom-5 sm:left-5">
                        <div role="group" aria-label="Featured offer slides" className="pointer-events-auto flex gap-1 rounded-full bg-black/40 px-1.5 backdrop-blur-sm">
                            {images.map((_, index) => (
                                <button
                                    key={index}
                                    type="button"
                                    aria-current={index === currentIndex ? "true" : undefined}
                                    onClick={() => goToSlide(index)}
                                    className="flex h-11 w-11 items-center justify-center rounded-full focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-3px] focus-visible:outline-white"
                                    aria-label={`Go to slide ${index + 1}`}
                                ><span aria-hidden="true" className={`h-2.5 rounded-full transition-[width,background-color] duration-200 ${index === currentIndex ? "w-6 bg-paprish-300" : "w-2.5 bg-white/70"}`} /></button>
                            ))}
                        </div>
                        <button type="button" aria-label={autoPlayPaused ? "Resume featured slides" : "Pause featured slides"} aria-pressed={autoPlayPaused} onClick={(event) => { event.stopPropagation(); setAutoPlayPaused((paused) => !paused); }} className="pointer-events-auto flex h-11 w-11 items-center justify-center rounded-full bg-black/40 text-white backdrop-blur-sm transition-colors hover:bg-black/60 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-3px] focus-visible:outline-white">
                            {autoPlayPaused ? <svg width="14" height="14" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path d="M6 4.5 16 10 6 15.5v-11Z" /></svg> : <svg width="14" height="14" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path d="M5 4h3v12H5zm7 0h3v12h-3z" /></svg>}
                        </button>
                    </div>
                )}

                {/* Birthday offer shortcut */}
                <button
                    onClick={() => window.dispatchEvent(new CustomEvent("open-birthday-offer"))}
                    aria-label="Open the Paprish Foods birthday offer"
                    className="absolute bottom-4 right-4 z-10 flex items-center gap-2.5 rounded-full border border-white/75 bg-white/95 py-2 pl-2 pr-3.5 text-left opacity-100 shadow-lg shadow-charcoal/20 backdrop-blur-md transition duration-200 hover:-translate-y-0.5 hover:shadow-xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-crimson-700 sm:bottom-5 sm:right-5 sm:opacity-0 sm:pointer-events-none sm:group-hover:opacity-100 sm:group-hover:pointer-events-auto sm:focus-visible:opacity-100 sm:focus-visible:pointer-events-auto"
                >
                    <span className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-crimson-700 to-paprish-500 text-white shadow-md shadow-crimson-700/20">
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                            <path d="M20 13v7H4v-7M2 7h20v6H2zM12 7v13" />
                            <path d="M12 7H7.5a2.5 2.5 0 1 1 2.36-3.33C10.61 5.25 12 7 12 7ZM12 7h4.5a2.5 2.5 0 1 0-2.36-3.33C13.39 5.25 12 7 12 7Z" />
                        </svg>
                    </span>
                    <span>
                        <span className="block text-[0.6rem] font-semibold uppercase tracking-[0.14em] text-paprish-700">A little celebration</span>
                        <span className="block text-xs font-bold text-charcoal">Birthday offer <span aria-hidden="true">↗</span></span>
                    </span>
                </button>
            </div>
        );
    };

    // --- Outer container – always rendered with same padding ---
    return (
        <section aria-label="Featured offers" className="spice-paper relative w-full overflow-hidden bg-cream pt-60 sm:pt-64 md:pt-72 lg:pt-88">

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
                {renderContent()}
            </div>
        </section>
    );
}
