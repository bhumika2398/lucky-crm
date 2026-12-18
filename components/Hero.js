"use client";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { pillGhost, pillLight, wrap } from "./ui";

// Banner slides. Replace the files in public/images to change them.
const slides = ["/images/hero.jpg", "/images/about.jpg", "/images/package-4.jpg"];

export default function Hero() {
  const [index, setIndex] = useState(0);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = setInterval(() => setIndex((i) => (i + 1) % slides.length), 5000);
    return () => clearInterval(timer);
  }, []);

  return (
    <section className="relative flex min-h-[100svh] items-center overflow-hidden bg-ink text-white">
      {slides.map((src, i) => (
        <Image key={src} src={src} alt="" fill preload={i === 0} sizes="100vw" className={`object-cover transition duration-[1200ms] ${i === index ? "scale-100 opacity-100" : "scale-110 opacity-0"}`} />
      ))}
      <div className="absolute inset-0 bg-gradient-to-r from-[#470105]/90 via-[#470105]/55 to-[#470105]/10" />
      <div className={`${wrap} relative pb-16 pt-28`}>
        <p className="font-display text-xs font-semibold uppercase tracking-[0.25em]">Event organisation · Kothanur</p>
        <h1 className="mt-5 max-w-4xl font-display text-4xl font-bold uppercase leading-[0.98] sm:text-7xl lg:text-8xl">
          Make Every Celebration <span className="text-white">Unforgettable</span>
        </h1>
        <p className="mt-6 max-w-md text-white/85">Browse services and packages, build your cart and send us your date.</p>
        <div className="mt-9 flex flex-wrap gap-3">
          <Link href="/services" className={pillLight}>Explore Services →</Link>
          <Link href="/packages" className={pillGhost}>View Packages</Link>
        </div>
      </div>
    </section>
  );
}
