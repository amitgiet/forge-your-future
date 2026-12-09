import React from "react";
import { Link } from "react-router-dom";
import { AlertOctagon, Globe } from "lucide-react";
import WorkedQuestionsBlock from "./WorkedQuestionsBlock";
import FlashcardsDeck from "./FlashcardsDeck";
import DataTable from "./DataTable";
import DiagramFigure from "./DiagramFigure";

function renderTable(rows, keyPrefix) {
  return <DataTable key={keyPrefix} rows={rows} />;
}

export default function LeafSections({ page, diagram }) {
  const { leaf, parentChapters = [], companionPath } = page;
  if (!leaf) return null;
  const isHi = page.lang === "hi";
  const bTermsRows =
    leaf.bilingualTerms?.length && !String(leaf.bilingualTerms[0]?.[0] || "").toLowerCase().includes("english")
      ? [[isHi ? "English Term" : "English Term", isHi ? "हिंदी अर्थ" : "Hindi Meaning", isHi ? "परीक्षा संकेत (Exam Cue)" : "Exam Cue"], ...leaf.bilingualTerms]
      : leaf.bilingualTerms;

  return (
    <div className="space-y-8">
      {companionPath && (
        <Link
          to={companionPath}
          className="inline-flex items-center gap-1.5 rounded-[6px] bg-white border border-slate-200 px-3 py-1 text-xs font-bold text-blue-700 hover:border-blue-300"
        >
          <Globe className="w-3.5 h-3.5" />
          {isHi ? "Read English Version" : "हिंदी + English Notes पढ़ें"}
        </Link>
      )}

      {isHi && (
        <div className="rounded-[8px] border border-amber-200 bg-amber-50/70 px-4 py-3 text-xs text-amber-950 leading-relaxed">
          <strong>NTA Bilingual Paper Rule:</strong> NEET UG में प्रश्न अंग्रेज़ी और हिंदी दोनों में आते हैं, लेकिन अनुवाद में अंतर होने पर <strong>अंग्रेज़ी शब्द व प्रतीक ही अंतिम माने जाते हैं</strong>। इसलिए नीचे हर कॉन्सेप्ट में अंग्रेज़ी NCERT कीवर्ड ब्रैकेट में दिए गए हैं।
        </div>
      )}

      <section className="rounded-[12px] border-2 border-blue-200 bg-gradient-to-br from-blue-50 via-white to-indigo-50/60 p-5 sm:p-6">
        <span className="inline-block rounded-[6px] bg-blue-600 px-3 py-0.5 text-[11px] font-bold uppercase tracking-wider text-white mb-2">
          {isHi ? "सीधा उत्तर और मुख्य नियम" : "Direct Answer Summary"}
        </span>
        <p className="text-sm sm:text-base font-medium text-[#0f172a] leading-relaxed">
          {leaf.directAnswer}
        </p>
      </section>

      {leaf.locator && (
        <section>
          <h2 className="text-lg font-black text-[#0f172a] mb-3">
            {isHi ? "NMC 2027 सिलेबस व NCERT लोकेटर" : "NMC 2027 Syllabus & NCERT Locator"}
          </h2>
          <div className="grid sm:grid-cols-2 gap-3">
            <div className="rounded-[8px] border border-slate-200 bg-white p-4">
              <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Subject & NMC Unit</div>
              <div className="text-sm font-bold text-[#0f172a] mt-1">{leaf.locator.nmcUnit}</div>
            </div>
            <div className="rounded-[8px] border border-slate-200 bg-white p-4">
              <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">NCERT Reference</div>
              <div className="text-sm font-bold text-[#0f172a] mt-1">{leaf.locator.ncertRef}</div>
            </div>
            <div className="rounded-[8px] border border-slate-200 bg-white p-4">
              <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Recent NEET PYQ Trend</div>
              <div className="text-sm font-bold text-blue-700 mt-1">{leaf.locator.pyqFrequency}</div>
            </div>
            <div className="rounded-[8px] border border-rose-200 bg-rose-50/60 p-4">
              <div className="text-[11px] font-bold uppercase tracking-wider text-rose-700">Excluded (Do Not Study)</div>
              <div className="text-sm font-semibold text-rose-950 mt-1">{leaf.locator.excludedSubtopics}</div>
            </div>
          </div>
          {parentChapters.length > 0 && (
            <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-slate-500">
              <span>{isHi ? "मुख्य चैप्टर पेज:" : "Parent Chapter Pillar:"}</span>
              {parentChapters.map((ch) => (
                <Link
                  key={ch.path}
                  to={ch.path}
                  className="rounded-[6px] bg-slate-100 hover:bg-blue-50 hover:text-blue-700 px-3 py-1 font-semibold text-slate-700 transition"
                >
                  {ch.name}
                </Link>
              ))}
            </div>
          )}
        </section>
      )}

      <DiagramFigure diagram={diagram} isHi={isHi} />

      {leaf.formulaTable?.length > 1 && (
        <section>
          <h2 className="text-xl sm:text-2xl font-black text-[#0f172a] mb-2">
            {isHi ? "प्रमुख सूत्र और लागू होने की शर्तें" : "Condition-Linked Formula & Unit-Trap Table"}
          </h2>
          {renderTable(leaf.formulaTable, `${leaf.slug}-formula`)}
        </section>
      )}

      {leaf.steps?.length > 0 && (
        <section>
          <h2 className="text-xl sm:text-2xl font-black text-[#0f172a] mb-4">
            {leaf.mechanismTitle || (isHi ? "क्रमबद्ध प्रक्रिया व मैकेनिज़्म" : "Step-by-Step Mechanism & Process Order")}
          </h2>
          <ol className="space-y-3">
            {leaf.steps.map((rawStep, idx) => {
              const step = typeof rawStep === "string" ? { title: rawStep, detail: "" } : rawStep;
              return (
                <li key={idx} className="rounded-[8px] border border-slate-200 bg-white p-4 flex gap-3.5">
                  <span className="shrink-0 w-7 h-7 rounded-full bg-blue-600 text-white text-xs font-black flex items-center justify-center">
                    {idx + 1}
                  </span>
                  <div>
                    <h3 className={`text-sm sm:text-base text-[#0f172a] ${step.detail ? "font-bold" : "font-medium"}`}>
                      {step.title}
                    </h3>
                    {step.detail && (
                      <p className="text-sm text-slate-600 leading-relaxed mt-1">{step.detail}</p>
                    )}
                  </div>
                </li>
              );
            })}
          </ol>
        </section>
      )}

      {leaf.extraSections?.map((sec, idx) => {
        const heading = sec.heading || sec.title;
        const paragraphs = sec.paragraphs || (sec.text ? [sec.text] : []);
        const bullets = sec.bullets || sec.items || [];
        return (
          <section key={idx}>
            {heading && <h2 className="text-xl sm:text-2xl font-black text-[#0f172a] mb-3">{heading}</h2>}
            {paragraphs.map((p, pIdx) => (
              <p key={pIdx} className="text-sm sm:text-base text-slate-600 leading-relaxed mb-3">
                {p}
              </p>
            ))}
            {bullets.length > 0 && (
              <ul className="list-disc pl-6 space-y-1.5 text-sm sm:text-base text-slate-600 leading-relaxed mb-4">
                {bullets.map((b, bIdx) => (
                  <li key={bIdx}>{b}</li>
                ))}
              </ul>
            )}
            {sec.table?.length > 1 && renderTable(sec.table, `${leaf.slug}-extra-${idx}`)}
          </section>
        );
      })}

      {leaf.comparisonMatrix?.length > 1 && (
        <section>
          <h2 className="text-xl sm:text-2xl font-black text-[#0f172a] mb-2">
            {leaf.comparisonTitle || (isHi ? "मुख्य तुलना तालिका" : "Master Comparison Matrix")}
          </h2>
          {renderTable(leaf.comparisonMatrix, `${leaf.slug}-cmp`)}
        </section>
      )}

      {leaf.ncertTraps?.length > 0 && (
        <section>
          <h2 className="flex items-center gap-2 text-xl sm:text-2xl font-black text-[#0f172a]">
            <AlertOctagon className="w-5 h-5 shrink-0 text-rose-600" />
            {isHi ? "NCERT ट्रैप्स और -1 निगेटिव मार्किंग से बचाव" : "NCERT Traps & -1 Negative-Mark Killers"}
          </h2>
          <ol className="mt-4 divide-y divide-slate-200 border-y border-slate-200">
            {leaf.ncertTraps.map((rawItem, idx) => {
              const item = typeof rawItem === "string" ? { trap: rawItem, fix: "" } : rawItem;
              return (
                <li key={idx} className="flex gap-3 py-4">
                  <span className="w-5 shrink-0 pt-px text-sm font-black tabular-nums text-rose-600">{idx + 1}</span>
                  <div className="min-w-0">
                    <p className="text-[15px] font-semibold leading-snug text-[#0f172a]">{item.trap}</p>
                    {item.fix && (
                      <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                        <span className="font-semibold text-emerald-700">{isHi ? "सही: " : "Fix: "}</span>
                        {item.fix}
                      </p>
                    )}
                  </div>
                </li>
              );
            })}
          </ol>
        </section>
      )}

      <WorkedQuestionsBlock questions={leaf.workedQuestions || []} isHi={isHi} />
      <FlashcardsDeck flashcards={leaf.flashcards || []} isHi={isHi} />

      {bTermsRows?.length > 1 && (
        <section>
          <h2 className="text-xl sm:text-2xl font-black text-[#0f172a] mb-2">
            {isHi ? "द्विभाषी शब्दावली (EN ↔ HI Key Terms)" : "Bilingual EN ↔ HI Key Terms Strip"}
          </h2>
          {renderTable(bTermsRows, `${leaf.slug}-bi`)}
        </section>
      )}
    </div>
  );
}
