import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import ScrollReveal from "./ScrollReveal";

export default function About() {
  const [founderPhoto, setFounderPhoto] = useState("/images/founder-esam.jpg");

  useEffect(() => {
    let active = true;
    async function loadFounderPhoto() {
      const { data, error } = await supabase
        .from("banners")
        .select("image_url")
        .eq("display_order", -1)
        .limit(1)
        .maybeSingle();

      if (!error && data?.image_url && active) setFounderPhoto(data.image_url);
    }
    loadFounderPhoto();
    return () => { active = false; };
  }, []);

  return (
    <section id="about" className="spice-paper spice-paper--lower-left relative overflow-hidden bg-cream py-20 sm:py-24 lg:py-32">
      <div aria-hidden="true" className="absolute -right-36 -top-36 h-96 w-96 rounded-full bg-paprish-200/30 blur-3xl" />

      <div className="relative z-10 mx-auto max-w-7xl px-6 lg:px-10">
        <ScrollReveal>
          <div className="mx-auto grid max-w-6xl overflow-hidden rounded-[2rem] bg-white shadow-[0_24px_80px_rgba(70,45,24,0.09)] lg:grid-cols-[0.95fr_1.05fr]">
            <div className="relative min-h-[360px] bg-paprish-200 sm:min-h-[480px]">
              <img
                src={founderPhoto}
                alt="Esam, Founder and Managing Director of Paprish Foods"
                className="absolute inset-0 h-full w-full object-cover object-center"
                width="547"
                height="548"
                decoding="async"
                loading="lazy"
              />
              <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-black/25 to-transparent lg:hidden" />
            </div>

            <div className="flex flex-col justify-center px-7 py-10 sm:px-12 sm:py-14 lg:px-14 lg:py-16">
              <div className="mb-5 inline-flex items-center gap-3">
                <span className="accent-line" />
                <span className="text-xs font-semibold uppercase tracking-[0.2em] text-crimson-700">The person behind the promise</span>
              </div>
              <h2 className="font-serif text-4xl font-bold leading-tight tracking-tight text-charcoal sm:text-5xl lg:text-6xl">
                Esam <span className="text-paprish-600">. I</span>
              </h2>
              <p className="mt-4 text-lg font-medium text-charcoal-muted sm:text-xl">
                Founder &amp; Managing Director
              </p>
              <p className="mt-1 text-sm font-semibold uppercase tracking-[0.14em] text-charcoal-muted/55">Paprish Foods</p>
              <div className="my-8 h-px w-16 bg-paprish-400" />
              <a href="#our-story" className="mt-8 inline-flex w-fit items-center gap-2 text-sm font-semibold text-crimson-700 transition-colors hover:text-crimson-900">
                Discover our story <span aria-hidden="true">↓</span>
              </a>
            </div>
          </div>
        </ScrollReveal>

        <div id="our-story" className="mx-auto max-w-5xl pt-24 sm:pt-28 lg:pt-32">
          <ScrollReveal>
            <div className="mx-auto max-w-3xl text-center">
              <div className="mb-5 inline-flex items-center gap-3">
                <span className="accent-line" />
                <span className="text-xs font-semibold uppercase tracking-[0.2em] text-crimson-700">Our story</span>
                <span className="accent-line" />
              </div>
              <h3 className="font-serif text-3xl font-bold leading-tight tracking-tight text-charcoal sm:text-4xl lg:text-5xl">
                What is <span className="text-crimson-700">Paprish Foods?</span>
              </h3>
              <p className="mt-6 text-base leading-relaxed text-charcoal-muted/75 sm:text-lg">
                At Paprish Foods, we redefine everyday food with a touch of purity and excellence. Our philosophy is rooted in creating products that are crafted with care, free from unnecessary chemicals, and rich in natural goodness.
              </p>
              <p className="mt-4 text-base leading-relaxed text-charcoal-muted/75 sm:text-lg">
                Every blend, every mix, and every product is designed to deliver a premium experience — from aromatic spices to ready-to-use mandi and biriyani kits.
              </p>
              <p className="mt-4 text-base leading-relaxed text-charcoal-muted/75 sm:text-lg">
                We are not just building a food brand; we are building a promise — a promise of purity, consistency, and excellence in every pack.
              </p>
            </div>
          </ScrollReveal>

          <ScrollReveal>
            <p className="mt-12 text-center font-serif text-lg font-semibold text-paprish-800 sm:text-xl">
              Paprish Foods — Where Purity Becomes a Promise.
            </p>
          </ScrollReveal>
        </div>
      </div>
    </section>
  );
}
