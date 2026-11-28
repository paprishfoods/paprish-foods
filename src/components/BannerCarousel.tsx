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
                <div className="relative aspect-video w-full overflow-hidden rounded-[1.5rem] bg-gray-200 shadow-xl shadow-charcoal/10 ring-1 ring-inset ring-paprish-200/50">
                    <div className="w-full h-full bg-gradient-to-r from-gray-200 via-gray-300 to-gray-200 animate-pulse" />
                </div>
            );
        }

        if (!images || images.length === 0) {
            // No banners – show a subtle placeholder (still occupies space)
            return (
                <div className="relative flex aspect-video w-full items-center justify-center overflow-hidden rounded-[1.5rem] bg-gradient-to-br from-cream via-white to-paprish-100 shadow-xl shadow-charcoal/10 ring-1 ring-inset ring-paprish-200/50">
                    <span className="rounded-full border border-paprish-200/70 bg-white/80 px-5 py-2 text-paprish-700 font-serif text-sm shadow-sm">Paprish Foods · Made with care</span>
                </div>
            );
        }

        // Actual carousel
        return (
            <div className="w-full">
            <div
                className="group relative aspect-video w-full select-none overflow-hidden rounded-[1.5rem] bg-paprish-50 shadow-[0_22px_55px_rgba(45,33,22,0.14)] ring-1 ring-inset ring-white/50"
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
                                className="h-full w-full bg-paprish-50 object-cover object-center"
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

                {/* Compact controls keep the banner clear on narrow screens. */}
                {images.length > 1 && (
                    <>
                    <div className="pointer-events-none absolute bottom-4 left-4 z-10 hidden justify-start gap-2 sm:flex sm:bottom-5 sm:left-5">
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
                    </>
                )}

                {/* Birthday offer shortcut */}
                <button
                    onClick={() => window.dispatchEvent(new CustomEvent("open-birthday-offer"))}
                    aria-label="Open the Paprish Foods birthday offer"
                    className="absolute bottom-5 right-5 z-10 hidden items-center gap-2.5 rounded-full border border-white/75 bg-white/95 py-2 pl-2 pr-3.5 text-left opacity-0 shadow-lg shadow-charcoal/20 backdrop-blur-md transition duration-200 hover:-translate-y-0.5 hover:shadow-xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-crimson-700 lg:flex lg:pointer-events-none lg:group-hover:pointer-events-auto lg:group-hover:opacity-100 lg:focus-visible:pointer-events-auto lg:focus-visible:opacity-100"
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
            {images.length > 1 && (
                <div className="mt-3 flex w-fit mx-auto items-center justify-center gap-1 rounded-full border border-paprish-200/70 bg-white/80 px-1 py-0.5 shadow-sm sm:hidden">
                    <button type="button" aria-label="Previous featured slide" onClick={() => goToSlide((currentIndex - 1 + images.length) % images.length)} className="flex h-8 w-8 items-center justify-center rounded-full text-paprish-800 transition-colors hover:bg-paprish-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-paprish-700">
                        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m15 18-6-6 6-6" /></svg>
                    </button>
                    <div role="group" aria-label="Choose featured slide" className="flex items-center justify-center gap-0.5 px-1">
                        {images.map((_, index) => (
                            <button key={index} type="button" aria-label={`Go to slide ${index + 1}`} aria-current={index === currentIndex ? "true" : undefined} onClick={() => goToSlide(index)} className="flex h-6 min-w-3 items-center justify-center rounded-full focus-visible:outline focus-visible:outline-2 focus-visible:outline-paprish-700">
                                <span aria-hidden="true" className={`h-1.5 rounded-full transition-all duration-200 ${index === currentIndex ? "w-3.5 bg-paprish-700" : "w-1.5 bg-paprish-300"}`} />
                            </button>
                        ))}
                    </div>
                    <button type="button" aria-label="Next featured slide" onClick={() => goToSlide((currentIndex + 1) % images.length)} className="flex h-8 w-8 items-center justify-center rounded-full text-paprish-800 transition-colors hover:bg-paprish-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-paprish-700">
                        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m9 18 6-6-6-6" /></svg>
                    </button>
                </div>
            )}
            <a href="#products" aria-label="Explore Paprish Foods products" className="group mx-auto mt-8 flex min-h-11 w-fit items-center justify-center gap-3 rounded-full border border-paprish-200 bg-white/90 py-1.5 pl-5 pr-1.5 text-sm font-semibold text-charcoal shadow-sm transition-all hover:border-paprish-400 hover:shadow-md focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-crimson-700 sm:hidden">
                Explore Products
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-crimson-700 text-white transition-transform group-hover:translate-x-0.5 group-hover:bg-crimson-800">
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14M12 5l7 7-7 7" /></svg>
                </span>
            </a>
            </div>
        );
    };

    // --- Outer container – always rendered with same padding ---
    return (
        <section aria-label="Featured offers" className="relative flex min-h-[100svh] w-full flex-col overflow-hidden pb-14 pt-32 sm:pb-16 sm:pt-48 lg:pb-20 lg:pt-64 xl:pt-72">
            <img
                src="/images/spice-sprig.svg"
                alt=""
                aria-hidden="true"
                className="pointer-events-none absolute right-0 top-0 w-44 opacity-70 sm:right-4 sm:top-2 sm:w-64 lg:right-8 lg:top-4 lg:w-80"
            />
            <img
                src="/images/spice-sprig.svg"
                alt=""
                aria-hidden="true"
                className="pointer-events-none absolute left-0 bottom-[8%] w-40 opacity-70 sm:left-4 sm:w-56 lg:left-8 lg:bottom-[10%] lg:w-72"
            />

            <div className="relative z-10 mx-auto flex w-full max-w-[88rem] flex-1 flex-col justify-center px-4 sm:px-6 lg:px-8">
                {renderContent()}
                <a href="#products" aria-label="Explore Paprish Foods products" className="group mx-auto mt-8 hidden min-h-14 w-fit items-center justify-center gap-4 rounded-full border border-paprish-200 bg-white/90 py-2 pl-7 pr-2 text-base font-semibold text-charcoal shadow-md shadow-charcoal/5 transition-all duration-300 hover:-translate-y-0.5 hover:border-paprish-400 hover:shadow-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-crimson-700 lg:flex">
                    Explore Our Products
                    <span className="flex h-10 w-10 items-center justify-center rounded-full bg-crimson-700 text-white transition-all duration-300 group-hover:translate-x-0.5 group-hover:bg-crimson-800">
                        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14M12 5l7 7-7 7" /></svg>
                    </span>
                </a>
            </div>
        </section>
    );
}
