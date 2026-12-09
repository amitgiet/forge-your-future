import React from "react";

// Three real app screens fanned out under the landing hero. The center phone faces forward; the side
// phones sit behind it, tilted outward. The stage is white on top and navy below, so the phones straddle
// the seam into the navy stats strip that follows the hero.
const PHONES = [
  { key: "left", src: "/landing/hero-home.webp", alt: "NEETFORGE home screen with daily DPP and quick actions" },
  { key: "right", src: "/landing/hero-flashcards.webp", alt: "NEETFORGE flashcards screen with Biology and Chemistry decks" },
  {
    key: "center",
    src: "/landing/hero-test.webp",
    alt: "NEETFORGE NTA-style test player showing a pBR322 question with its NCERT diagram",
    priority: true,
  },
];

const Phone = ({ src, alt, priority }) => (
  <div className="w-full h-full rounded-[42px] bg-[#090D16] p-[9px] ring-1 ring-white/15 shadow-2xl">
    <div className="w-full h-full rounded-[34px] overflow-hidden flex flex-col bg-[#F1F5F9]">
      <div className="px-5 pt-2 pb-1 flex items-center justify-between text-[10px] font-semibold text-white bg-[#1E3A8A] shrink-0" aria-hidden="true">
        <span>9:41</span>
        <span className="w-16 h-3.5 bg-black rounded-full" />
        <span>5G</span>
      </div>
      <img
        src={src}
        alt={alt}
        width={278}
        height={581}
        loading={priority ? "eager" : "lazy"}
        fetchPriority={priority ? "high" : "auto"}
        decoding="async"
        className="block w-full flex-1 min-h-0 object-cover object-top"
      />
    </div>
  </div>
);

export default function HeroPhoneFan() {
  return (
    <div className="hero-fan-stage">
      {PHONES.map((p) => (
        <div key={p.key} className={`hero-fan-phone hero-fan-${p.key}`}>
          <Phone {...p} />
        </div>
      ))}
    </div>
  );
}
