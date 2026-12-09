import React, { useState } from "react";
import { CheckCircle2, Eye, EyeOff } from "lucide-react";

export default function WorkedQuestionsBlock({ questions = [], isHi = false }) {
  const [selected, setSelected] = useState({});
  const [revealed, setRevealed] = useState({});

  if (!questions.length) return null;

  const chooseOption = (qIdx, optIdx) => {
    setSelected((prev) => ({ ...prev, [qIdx]: optIdx }));
    setRevealed((prev) => ({ ...prev, [qIdx]: true }));
  };

  const toggleReveal = (qIdx) => {
    setRevealed((prev) => ({ ...prev, [qIdx]: !prev[qIdx] }));
  };

  return (
    <section className="my-10">
      <div className="mb-4">
        <span className="inline-block rounded-[6px] bg-violet-100 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-violet-800">
          {isHi ? "4 बहु-प्रारूप NEET प्रश्न" : "4 Worked Multi-Format NEET Questions"}
        </span>
        <h2 className="mt-2 text-xl sm:text-2xl font-black text-[#0f172a]">
          {isHi ? "अभ्यास प्रश्न और NCERT व्याख्या" : "Worked Practice Questions & NTA Trap Check"}
        </h2>
      </div>

      <div className="space-y-5">
        {questions.map((q, qIdx) => {
          const picked = selected[qIdx];
          const isOpen = Boolean(revealed[qIdx]);
          return (
            <div key={qIdx} className="rounded-[8px] border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                <span className="inline-block rounded-[8px] bg-slate-100 px-2.5 py-1 text-xs font-bold text-slate-700">
                  Q{qIdx + 1} • {q.format}
                </span>
                <button
                  type="button"
                  onClick={() => toggleReveal(qIdx)}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-600 hover:underline"
                >
                  {isOpen ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  {isOpen
                    ? isHi ? "उत्तर छिपाएँ" : "Hide Answer"
                    : isHi ? "उत्तर व व्याख्या देखें" : "Show Answer & Rationale"}
                </button>
              </div>

              <p className="text-sm sm:text-base font-medium text-[#0f172a] whitespace-pre-line leading-relaxed mb-4">
                {q.stem || q.question || q.q}
              </p>

              <div className="grid gap-2 sm:grid-cols-2">
                {q.options.map((opt, optIdx) => {
                  const isCorrect = optIdx === q.correctIndex;
                  const isPicked = picked === optIdx;
                  const label = /^[A-D]\)/.test(opt) ? opt : `${String.fromCharCode(65 + optIdx)}) ${opt}`;
                  let cls = "border-slate-200 bg-slate-50 text-slate-700 hover:border-blue-300";
                  if (isOpen && isCorrect) {
                    cls = "border-emerald-400 bg-emerald-50 text-emerald-900 font-semibold";
                  } else if (isOpen && isPicked && !isCorrect) {
                    cls = "border-rose-300 bg-rose-50 text-rose-900";
                  }
                  return (
                    <button
                      key={optIdx}
                      type="button"
                      onClick={() => chooseOption(qIdx, optIdx)}
                      className={`text-left rounded-[12px] border px-3.5 py-2.5 text-sm transition ${cls}`}
                    >
                      {label}
                    </button>
                  );
                })}
              </div>

              {isOpen && (
                <div className="mt-4 rounded-[12px] border border-emerald-200 bg-emerald-50/70 px-4 py-3 text-sm text-emerald-950">
                  <div className="flex items-center gap-1.5 font-bold mb-1">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    {isHi ? "सही उत्तर:" : "Correct Option:"}{" "}
                    {/^[A-D]\)/.test(q.options[q.correctIndex])
                      ? q.options[q.correctIndex]
                      : `${String.fromCharCode(65 + q.correctIndex)}) ${q.options[q.correctIndex]}`}
                  </div>
                  <p className="text-xs sm:text-sm leading-relaxed text-slate-700">{q.rationale}</p>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
