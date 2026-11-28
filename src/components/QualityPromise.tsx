import ScrollReveal from "./ScrollReveal";

const features = [
  {
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
      </svg>
    ),
    title: "Source Verified",
    description: "Every spice and ingredient is traceable to its origin. We work exclusively with certified farmers who share our commitment to 100% natural, chemical-free agriculture.",
  },
  {
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="3" width="18" height="18" rx="3" />
        <path d="M8 12l3 3 5-5" />
      </svg>
    ),
    title: "Lab Tested",
    description: "Our masalas and instant snack mixes undergo rigorous quality checks. Each batch is tested to ensure zero artificial colors, zero preservatives, and absolute purity.",
  },
  {
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M21 10V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2h4" />
        <circle cx="16" cy="16" r="4" />
        <path d="M10 14v4M8 16h4" />
      </svg>
    ),
    title: "Hygienic Packaging",
    description: "Our instant mixes and spices are packed in a controlled environment with minimal human contact, locking in the authentic aroma and natural shelf life.",
  },
  {
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="10" />
        <path d="M12 6v6l4 2" />
      </svg>
    ),
    title: "Freshness Guaranteed",
    description: "We produce our batter mixes and masalas in small batches. This ensures the authentic, home-cooked flavor reaches your kitchen at its absolute peak.",
  },
];

export default function QualityPromise() {
  return (
    <section id="quality" className="spice-paper relative overflow-hidden border-y border-paprish-200/70 bg-parchment py-20 sm:py-24 lg:py-28">
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        <div className="grid items-start gap-12 lg:grid-cols-[0.85fr_1.15fr] lg:gap-20">
          <ScrollReveal>
            <div className="mb-6 inline-flex items-center gap-3">
              <span className="h-px w-9 bg-paprish-500" />
              <span className="text-xs font-semibold uppercase tracking-[0.18em] text-paprish-700">
                Quality Promise
              </span>
            </div>
            <h2 className="normal-case mb-6 max-w-lg font-serif text-4xl font-semibold leading-[1.08] tracking-tight text-charcoal sm:text-5xl lg:text-[3.5rem]">
              We don’t cut corners. <span className="text-paprish-700">Ever.</span>
            </h2>
            <p className="mb-9 max-w-md text-base leading-relaxed text-charcoal-muted/70">
              Quality isn't a department at Paprish — it's the foundation of everything we do. From farm to packet, every step is designed to preserve what nature intended.
            </p>
            <div className="flex items-start gap-5 border-l-2 border-paprish-400 pl-5 py-1">
              <span className="font-serif text-4xl font-semibold leading-none tracking-tight text-paprish-800 sm:text-5xl">100%</span>
              <div className="pt-0.5">
                <div className="text-sm font-semibold text-charcoal">Satisfaction Promise</div>
                <p className="mt-1.5 max-w-xs text-sm leading-relaxed text-charcoal-muted/65">Not happy with the quality? We'll make it right — no questions asked.</p>
              </div>
            </div>
          </ScrollReveal>

          <div className="grid gap-3.5 sm:grid-cols-2 sm:gap-4">
            {features.map((feature, i) => (
              <ScrollReveal key={feature.title} delay={i * 100}>
                <article className="group h-full rounded-2xl border border-paprish-200/70 bg-white/85 p-5 shadow-[0_4px_18px_rgba(70,45,24,0.025)] transition duration-200 hover:-translate-y-0.5 hover:border-paprish-300 hover:shadow-[0_12px_28px_rgba(70,45,24,0.07)] sm:p-6">
                  <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-paprish-50 text-paprish-700 transition-colors group-hover:bg-paprish-100">
                    {feature.icon}
                  </div>
                  <h3 className="normal-case mb-2 font-serif text-base font-semibold text-charcoal">{feature.title}</h3>
                  <p className="text-sm leading-relaxed text-charcoal-muted/65">{feature.description}</p>
                </article>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
