import { useState, useEffect, useRef } from 'react';

interface BannerCarouselProps {
    images: string[];
    loading?: boolean;
    introVisible: boolean;
    onReady: () => void;
}

export default function BannerCarousel({ images, loading = false, introVisible, onReady }: BannerCarouselProps) {
    const [currentIndex, setCurrentIndex] = useState<number | null>(null);
    const [states, setStates] = useState<Record<number, "ready" | "failed">>({});
    const [isPaused, setIsPaused] = useState(false);
    const [autoPlayPaused, setAutoPlayPaused] = useState(false);
    const touchStartX = useRef<number | null>(null);

    // Respect the first slot until it fails or the intro deadline passes.
    useEffect(() => {
        if (loading || currentIndex !== null) return;
        const first = images.findIndex((_, i) => states[i] === "ready");
        if (first >= 0 && (first === 0 || states[0] === "failed" || !introVisible)) {
            setCurrentIndex(first);
        }
    }, [images, states, currentIndex, loading, introVisible]);

    useEffect(() => {
        if (introVisible && !loading && (currentIndex !== null || images.every((_, i) => states[i] === "failed"))) {
            onReady();
        }
    }, [introVisible, loading, currentIndex, images, states, onReady]);

    function adjacent(direction: number) {
        if (currentIndex === null) return null;
        for (let step = 1; step < images.length; step++) {
            const index = (currentIndex + direction * step + images.length) % images.length;
            if (states[index] !== "failed") return index;
        }
        return null;
    }

    const next = adjacent(1);
    const nextReady = next !== null && states[next] === "ready";
    useEffect(() => {
        if (introVisible || !nextReady || isPaused || autoPlayPaused) return;
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
        const timer = window.setTimeout(() => setCurrentIndex(next), 5000);
        return () => window.clearTimeout(timer);
    }, [introVisible, next, nextReady, isPaused, autoPlayPaused]);

    function handlePointerUp(event: React.PointerEvent) {
        const start = touchStartX.current;
        touchStartX.current = null;
        setIsPaused(false);
        if (start === null || Math.abs(start - event.clientX) < 50) return;
        const target = adjacent(start > event.clientX ? 1 : -1);
        if (target !== null && states[target] === "ready") setCurrentIndex(target);
    }

    const renderContent = () => {
        return (
            <div className="w-full">
            <div
                className="group relative aspect-video w-full touch-pan-y touch-pinch-zoom select-none overflow-hidden rounded-2xl bg-cream shadow-[0_12px_32px_-12px_rgba(66,42,20,0.28)] ring-[3px] ring-[#fffaf1] sm:rounded-[1.5rem] sm:ring-4"
                onPointerDown={event => {
                    if (!event.isPrimary || (event.target as Element).closest("button")) return;
                    event.currentTarget.setPointerCapture(event.pointerId);
                    touchStartX.current = event.clientX;
                    setIsPaused(true);
                }}
                onPointerUp={handlePointerUp}
                onPointerCancel={() => { touchStartX.current = null; setIsPaused(false); }}
            >
                {currentIndex === null && (
                    <div className="absolute inset-0 grid place-items-center bg-cream">
                        <img src="/images/logo.webp" alt="Paprish Foods" className="h-1/2 w-auto" />
                    </div>
                )}
                {images.map((src, index) => (
                    <img
                        key={src + index}
                        src={src}
                        alt={`Paprish Foods offer banner, slide ${index + 1}`}
                        aria-hidden={index !== currentIndex}
                        draggable={false}
                        className={`absolute inset-0 h-full w-full object-contain ${introVisible ? "" : "transition-opacity duration-300 motion-reduce:transition-none"} ${index === currentIndex ? "opacity-100" : "opacity-0"}`}
                        loading="eager"
                        decoding="async"
                        fetchPriority={index === 0 ? "high" : "low"}
                        width="1600"
                        height="900"
                        onLoad={async event => {
                            const image = event.currentTarget;
                            try {
                                await image.decode();
                            } catch {
                                if (!image.naturalWidth) {
                                    setStates(prev => ({ ...prev, [index]: "failed" }));
                                    return;
                                }
                            }
                            setStates(prev => ({ ...prev, [index]: "ready" }));
                        }}
                        onError={() => setStates(prev => ({ ...prev, [index]: "failed" }))}
                    />
                ))}

                {/* Compact controls keep the banner clear on narrow screens. */}
                {next !== null && (
                    <>
                    <div className="pointer-events-none absolute bottom-4 left-4 z-10 hidden justify-start gap-2 sm:flex sm:bottom-5 sm:left-5">
                        <div role="group" aria-label="Featured offer slides" className="pointer-events-auto flex gap-1 rounded-full bg-black/40 px-1.5 backdrop-blur-sm">
                            {images.map((_, index) => (
                                <button
                                    key={index}
                                    type="button"
                                    aria-current={index === currentIndex ? "true" : undefined}
                                    disabled={states[index] !== "ready"}
                                    onClick={() => setCurrentIndex(index)}
                                    className="flex h-11 w-11 disabled:opacity-40 items-center justify-center rounded-full focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-3px] focus-visible:outline-white"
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
            <div className="mx-auto mt-7 flex w-full max-w-xs flex-col items-center justify-center gap-2.5 px-3 sm:mt-8 sm:max-w-sm sm:gap-3 lg:mt-10 lg:max-w-md">
                <a href="#products" aria-label="Explore Paprish Foods products" className="group flex w-full min-h-11 items-center justify-center gap-2 rounded-full border border-paprish-200 bg-white/90 py-1.5 pl-4 pr-2 text-xs font-semibold text-charcoal shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-paprish-400 hover:shadow-md focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-crimson-700 sm:min-h-12 sm:pl-5 sm:text-sm lg:min-h-14 lg:gap-3 lg:py-3 lg:pl-7 lg:text-base">
                    <span className="lg:hidden">Explore Products</span>
                    <span className="hidden lg:inline">Explore Our Products</span>
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-crimson-700 text-white transition-all duration-300 group-hover:translate-x-0.5 group-hover:bg-crimson-800 sm:h-9 sm:w-9 lg:h-10 lg:w-10">
                        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="sm:h-4 sm:w-4 lg:h-[17px] lg:w-[17px]"><path d="M5 12h14M12 5l7 7-7 7" /></svg>
                    </span>
                </a>
                <a href="#contact" aria-label="Contact Paprish Foods" className="group flex w-full min-h-11 items-center justify-center gap-1.5 rounded-full bg-crimson-700 px-3 py-2 text-xs font-semibold text-white shadow-md shadow-crimson-700/20 transition-all duration-300 hover:-translate-y-0.5 hover:bg-crimson-800 hover:shadow-lg hover:shadow-crimson-700/25 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-crimson-700 sm:hidden">
                    Contact
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="transition-transform duration-300 group-hover:translate-x-0.5 sm:h-4 sm:w-4"><path d="M5 12h14M12 5l7 7-7 7" /></svg>
                </a>
            </div>
            </div>
        );
    };

    // --- Outer container – always rendered with same padding ---
    return (
        <section aria-label="Featured offers" className="relative flex min-h-[100svh] w-full flex-col overflow-hidden pb-14 pt-32 sm:pb-16 sm:pt-48 lg:pb-20 lg:pt-56 xl:pt-64">
            <img
                src="/images/spice-sprig.svg"
                alt=""
                aria-hidden="true"
                className="pointer-events-none absolute right-0 top-0 w-44 opacity-40 sm:right-4 sm:top-2 sm:w-64 lg:right-8 lg:top-4 lg:w-80"
            />
            <img
                src="/images/spice-sprig.svg"
                alt=""
                aria-hidden="true"
                className="pointer-events-none absolute left-0 bottom-[8%] w-40 opacity-40 sm:left-4 sm:w-56 lg:left-8 lg:bottom-[10%] lg:w-72"
            />

            <div className="relative z-10 mx-auto flex w-full max-w-[88rem] flex-1 flex-col justify-center px-4 sm:px-6 lg:px-8">
                {renderContent()}
            </div>
        </section>
    );
}
