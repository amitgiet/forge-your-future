import React, { useState } from "react";
import { RotateCw } from "lucide-react";

export default function FlashcardsDeck({ flashcards = [], isHi = false }) {
  const [openMap, setOpenMap] = useState({});
  const allOpen = flashcards.length > 0 && flashcards.every((_, i) => openMap[i]);

  if (!flashcards.length) return null;

  const toggleCard = (idx) => {
    setOpenMap((prev) => ({ ...prev, [idx]: !prev[idx] }));
  };

  const toggleAll = () => {
    const next = !allOpen;
    const mapped = {};
    flashcards.forEach((_, i) => {
      mapped[i] = next;
    });
    setOpenMap(mapped);
  };

  return (
    <section className="my-10">
      <div className="flex flex-wrap items-end justify-between gap-3 mb-4">
        <div>
          <span className="inline-block rounded-[6px] bg-amber-100 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-amber-800">
            {isHi ? "5 सक्रिय स्मरण फ्लैशकार्ड (Education Q&A)" : "5 Active-Recall Flashcards"}
          </span>
          <h2 className="mt-2 text-xl sm:text-2xl font-black text-[#0f172a]">
            {isHi ? "तेज़ दोहराव फ्लैशकार्ड" : "Quick Active-Recall Revision Cards"}
          </h2>
        </div>
        <button
          type="button"
          onClick={toggleAll}
          className="text-xs font-bold text-blue-600 hover:underline"
        >
          {allOpen
            ? isHi ? "सभी उत्तर छिपाएँ" : "Hide all answers"
            : isHi ? "सभी उत्तर दिखाएँ" : "Reveal all answers"}
        </button>
      </div>

      <div className="grid gap-3">
        {flashcards.map((fc, idx) => {
          const isOpen = Boolean(openMap[idx]);
          return (
            <div key={idx} className="rounded-[8px] border border-slate-200 bg-white overflow-hidden">
              <button
                type="button"
                onClick={() => toggleCard(idx)}
                className="w-full px-5 py-4 text-left flex items-start justify-between gap-4 hover:bg-slate-50 transition"
              >
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-amber-600 block mb-1">
                    Card {idx + 1}
                  </span>
                  <span className="text-sm sm:text-base font-bold text-[#0f172a]">{fc.q}</span>
                </div>
                <span className="shrink-0 inline-flex items-center gap-1 rounded-[6px] border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-semibold text-slate-600">
                  <RotateCw className="w-3 h-3" />
                  {isOpen ? (isHi ? "छिपाएँ" : "Hide") : (isHi ? "उत्तर" : "Flip")}
                </span>
              </button>
              {isOpen && (
                <div className="border-t border-slate-100 bg-amber-50/40 px-5 py-3.5 text-sm text-slate-700 leading-relaxed">
                  {fc.a}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
