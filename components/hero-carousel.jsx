"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight, MessageCircle } from "lucide-react";
import { heroSlides, promos, siteConfig } from "@/lib/site-config";
import { formatCurrency } from "@/lib/pricing";

function promoHref(promo) {
  const message = `Hola ${siteConfig.name}, quiero la promo: ${promo.detail} a ${formatCurrency(promo.price)}.`;
  return `https://wa.me/${siteConfig.whatsappNumber}?text=${encodeURIComponent(message)}`;
}

export default function HeroCarousel() {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [touchStart, setTouchStart] = useState(null);
  const count = heroSlides.length;

  const go = (next) => setIndex((next + count) % count);

  useEffect(() => {
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (paused || reduceMotion) return undefined;
    const timer = setInterval(() => setIndex((current) => (current + 1) % count), 4500);
    return () => clearInterval(timer);
  }, [paused, count]);

  function handleTouchEnd(event) {
    if (touchStart === null) return;
    const delta = event.changedTouches[0].clientX - touchStart;
    if (Math.abs(delta) > 40) go(index + (delta < 0 ? 1 : -1));
    setTouchStart(null);
  }

  return (
    <div className="relative z-10 flex-1 pb-8 lg:pb-0">
      <div
        role="region"
        aria-roledescription="carrusel"
        aria-label="Fotos y promos"
        className="relative mx-auto aspect-[4/5] max-h-[720px] overflow-hidden rounded-[2rem] bg-terracota shadow-soft"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        onFocus={() => setPaused(true)}
        onBlur={() => setPaused(false)}
        onTouchStart={(event) => setTouchStart(event.touches[0].clientX)}
        onTouchEnd={handleTouchEnd}
      >
        <div
          className="flex h-full transition-transform duration-700 ease-out"
          style={{ transform: `translateX(-${index * 100}%)` }}
        >
          {heroSlides.map((slide, i) => (
            <div key={slide.src} className="relative h-full min-w-full" aria-hidden={i !== index}>
              <Image
                src={slide.src}
                alt={slide.alt}
                fill
                sizes="(min-width: 1024px) 46vw, 100vw"
                className="photo-polish object-cover"
                priority={i === 0}
              />
            </div>
          ))}
        </div>

        <button
          type="button"
          onClick={() => go(index - 1)}
          aria-label="Foto anterior"
          className="absolute left-3 top-1/3 grid h-11 w-11 place-items-center rounded-full bg-white/85 text-tinta shadow-soft backdrop-blur transition hover:bg-white focus:outline-none focus:ring-4 focus:ring-maiz/50"
        >
          <ChevronLeft size={22} aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={() => go(index + 1)}
          aria-label="Foto siguiente"
          className="absolute right-3 top-1/3 grid h-11 w-11 place-items-center rounded-full bg-white/85 text-tinta shadow-soft backdrop-blur transition hover:bg-white focus:outline-none focus:ring-4 focus:ring-maiz/50"
        >
          <ChevronRight size={22} aria-hidden="true" />
        </button>

        <div className="absolute inset-x-0 top-4 flex justify-center gap-2">
          {heroSlides.map((slide, i) => (
            <button
              key={slide.src}
              type="button"
              onClick={() => go(i)}
              aria-label={`Ir a la foto ${i + 1}`}
              aria-current={i === index}
              className={`h-2.5 rounded-full transition-all ${i === index ? "w-7 bg-white" : "w-2.5 bg-white/55"}`}
            />
          ))}
        </div>

        <div className="absolute inset-x-4 bottom-4 rounded-3xl border border-white/35 bg-white/92 p-4 shadow-soft backdrop-blur-md sm:p-5">
          <p className="text-sm font-bold uppercase tracking-[0.16em] text-rojo">Promos con Sánguches</p>
          <ul className="mt-2 space-y-2">
            {promos.map((promo) => (
              <li key={promo.id}>
                <a
                  href={promoHref(promo)}
                  target="_blank"
                  rel="noreferrer"
                  className="group flex items-center justify-between gap-3 rounded-2xl bg-crema px-4 py-3 transition hover:bg-maiz/40 focus:outline-none focus:ring-4 focus:ring-maiz/50"
                >
                  <span className="text-sm font-bold leading-5 text-tinta sm:text-base">{promo.detail}</span>
                  <span className="flex shrink-0 items-center gap-2 text-xl font-black text-rojo">
                    {formatCurrency(promo.price)}
                    <MessageCircle size={18} className="text-valle" aria-hidden="true" />
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
