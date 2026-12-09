import React from "react";

// Swipeable row of app screens below the hero (which already shows Home, the test player and flashcards).
// No autoplay or controls: phones swipe with snap, desktop shows all five in one row.
const SCREENS = [
  { key: "toppers", title: "Toppers' Essentials", desc: "Notes, podcasts, crosswords and memes for every chapter." },
  { key: "formulas", title: "Formula cards", desc: "167 Physics formula decks for quick revision." },
  { key: "roadmap", title: "Chapter roadmap", desc: "Sub-topic tests that pick up where you left off." },
  { key: "tests", title: "Test series", desc: "344+ tests, Astra full mocks and a custom test builder." },
  { key: "neuronz", title: "NeuronZ revision", desc: "Missed questions come back right before you forget them." },
];

export default function AppScreensStrip() {
  return (
    <section id="live-app" className="scroll-mt-16 bg-white py-14 sm:py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <span className="inline-block px-3.5 py-1 rounded-full bg-[#EFF6FF] border border-[#BFDBFE] text-[#1E3A8A] text-xs font-bold uppercase tracking-wider">
          01 &bull; Inside the App
        </span>
        <h2 className="mt-3.5 font-display font-extrabold text-2xl sm:text-4xl text-[#0F172A] tracking-tight">
          More Inside NEETFORGE.
        </h2>
        <p className="mt-2 text-sm text-slate-500 sm:hidden">Swipe to see more &rarr;</p>
      </div>

      <ul className="mt-8 sm:mt-12 flex gap-4 sm:gap-6 overflow-x-auto snap-x snap-mandatory px-4 sm:px-6 pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden xl:justify-center xl:overflow-visible">
        {SCREENS.map((s) => (
          <li key={s.key} className="snap-center shrink-0 w-[200px] sm:w-[210px]">
            <div className="rounded-[30px] bg-[#090D16] p-[6px] ring-1 ring-black/5 shadow-xl">
              <img
                src={`/landing/screen-${s.key}.webp`}
                alt={`NEETFORGE ${s.title} screen`}
                width={198}
                height={410}
                loading="lazy"
                decoding="async"
                className="block w-full h-auto rounded-[24px]"
              />
            </div>
            <h3 className="mt-4 font-display font-bold text-base text-[#0F172A]">{s.title}</h3>
            <p className="mt-1 text-sm text-slate-600 leading-snug">{s.desc}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
