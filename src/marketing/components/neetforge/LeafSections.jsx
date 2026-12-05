import React from "react";
import { Link } from "react-router-dom";
import { AlertOctagon, BookOpen, CheckCircle2, Globe, ShieldCheck } from "lucide-react";
import WorkedQuestionsBlock from "./WorkedQuestionsBlock";
import FlashcardsDeck from "./FlashcardsDeck";

function renderTable(rows, keyPrefix) {
  if (!rows || rows.length < 2) return null;
  return (
    <div className="my-5 overflow-x-auto rounded-2xl border border-slate-200 bg-white">
      <table className="w-full text-sm text-left">
        <thead className="bg-slate-50 text-[#0f172a] border-b border-slate-200">
          <tr>
            {rows[0].map((col, idx) => (
              <th key={`${keyPrefix}-h-${idx}`} className="px-4 py-3 font-bold whitespace-nowrap">
                {col}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.slice(1).map((row, rIdx) => (
            <tr key={`${keyPrefix}-r-${rIdx}`} className="border-t border-slate-100 text-slate-700 align-top">
              {row.map((cell, cIdx) => (
                <td key={`${keyPrefix}-c-${rIdx}-${cIdx}`} className="px-4 py-2.5 leading-relaxed">
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function LeafSections({ page, diagram }) {
  const { leaf, author, reviewer, parentChapters = [], companionPath } = page;
  if (!leaf) return null;
  const isHi = page.lang === "hi";
  const bTermsRows =
    leaf.bilingualTerms?.length && !String(leaf.bilingualTerms[0]?.[0] || "").toLowerCase().includes("english")
      ? [[isHi ? "English Term" : "English Term", isHi ? "हिंदी अर्थ" : "Hindi Meaning", isHi ? "परीक्षा संकेत (Exam Cue)" : "Exam Cue"], ...leaf.bilingualTerms]
      : leaf.bilingualTerms;

  return (
    <div className="space-y-8">
      {(author || reviewer || companionPath) && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-slate-50/70 px-4 py-3 text-xs text-slate-600">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
            {author && (
              <span className="inline-flex items-center gap-1.5">
                <BookOpen className="w-3.5 h-3.5 text-blue-600" />
                By <Link to="/about#editorial-board" className="font-semibold text-[#0f172a] hover:text-blue-600">{author.name}</Link>
              </span>
            )}
            {reviewer && (
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                Reviewed by <Link to="/about#editorial-board" className="font-semibold text-emerald-800 hover:underline">{reviewer.name}</Link>
              </span>
            )}
          </div>
          {companionPath && (
            <Link
              to={companionPath}
              className="inline-flex items-center gap-1.5 rounded-full bg-white border border-slate-200 px-3 py-1 font-bold text-blue-700 hover:border-blue-300"
            >
              <Globe className="w-3.5 h-3.5" />
              {isHi ? "Read English Version" : "हिंदी + English Notes पढ़ें"}
            </Link>
          )}
        </div>
      )}

      {isHi && (
        <div className="rounded-2xl border border-amber-200 bg-amber-50/70 px-4 py-3 text-xs text-amber-950 leading-relaxed">
          <strong>NTA Bilingual Paper Rule:</strong> NEET UG में प्रश्न अंग्रेज़ी और हिंदी दोनों में आते हैं, लेकिन अनुवाद में अंतर होने पर <strong>अंग्रेज़ी शब्द व प्रतीक ही अंतिम माने जाते हैं</strong>। इसलिए नीचे हर कॉन्सेप्ट में अंग्रेज़ी NCERT कीवर्ड ब्रैकेट में दिए गए हैं।
        </div>
      )}

      <section className="rounded-3xl border-2 border-blue-200 bg-gradient-to-br from-blue-50 via-white to-indigo-50/60 p-5 sm:p-6">
        <span className="inline-block rounded-full bg-blue-600 px-3 py-0.5 text-[11px] font-bold uppercase tracking-wider text-white mb-2">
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
            <div className="rounded-2xl border border-slate-200 bg-white p-4">
              <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Subject & NMC Unit</div>
              <div className="text-sm font-bold text-[#0f172a] mt-1">{leaf.locator.nmcUnit}</div>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-4">
              <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">NCERT Reference</div>
              <div className="text-sm font-bold text-[#0f172a] mt-1">{leaf.locator.ncertRef}</div>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-4">
              <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Recent NEET PYQ Trend</div>
              <div className="text-sm font-bold text-blue-700 mt-1">{leaf.locator.pyqFrequency}</div>
            </div>
            <div className="rounded-2xl border border-rose-200 bg-rose-50/60 p-4">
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
                  className="rounded-full bg-slate-100 hover:bg-blue-50 hover:text-blue-700 px-3 py-1 font-semibold text-slate-700 transition"
                >
                  {ch.name}
                </Link>
              ))}
            </div>
          )}
        </section>
      )}

      {diagram && (
        <figure className="my-6 rounded-3xl border border-slate-200 bg-white p-4 sm:p-6 shadow-sm">
          <div className="text-sm font-black text-[#0f172a] mb-3">{diagram.title}</div>
          <div
            className="w-full overflow-x-auto flex justify-center [&>svg]:max-w-full [&>svg]:h-auto"
            dangerouslySetInnerHTML={{ __html: diagram.svg }}
          />
          <figcaption className="mt-3 text-xs text-slate-500 leading-relaxed text-center">
            {diagram.caption}
          </figcaption>
        </figure>
      )}

      {leaf.formulaTable?.length > 1 && (
        <section>
          <h2 className="text-2xl font-black text-[#0f172a] mb-2">
            {isHi ? "प्रमुख सूत्र और लागू होने की शर्तें" : "Condition-Linked Formula & Unit-Trap Table"}
          </h2>
          {renderTable(leaf.formulaTable, `${leaf.slug}-formula`)}
        </section>
      )}

      {leaf.steps?.length > 0 && (
        <section>
          <h2 className="text-2xl font-black text-[#0f172a] mb-4">
            {leaf.mechanismTitle || (isHi ? "क्रमबद्ध प्रक्रिया व मैकेनिज़्म" : "Step-by-Step Mechanism & Process Order")}
          </h2>
          <ol className="space-y-3">
            {leaf.steps.map((rawStep, idx) => {
              const step = typeof rawStep === "string" ? { title: rawStep, detail: "" } : rawStep;
              return (
                <li key={idx} className="rounded-2xl border border-slate-200 bg-white p-4 flex gap-3.5">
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
            {heading && <h2 className="text-2xl font-black text-[#0f172a] mb-3">{heading}</h2>}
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
          <h2 className="text-2xl font-black text-[#0f172a] mb-2">
            {leaf.comparisonTitle || (isHi ? "मुख्य तुलना तालिका" : "Master Comparison Matrix")}
          </h2>
          {renderTable(leaf.comparisonMatrix, `${leaf.slug}-cmp`)}
        </section>
      )}

      {leaf.ncertTraps?.length > 0 && (
        <section className="rounded-3xl border border-rose-200 bg-rose-50/50 p-5 sm:p-6">
          <div className="flex items-center gap-2 text-rose-800 mb-4">
            <AlertOctagon className="w-5 h-5" />
            <h2 className="text-xl font-black">
              {isHi ? "NCERT ट्रैप्स और -1 निगेटिव मार्किंग से बचाव" : "NCERT Traps & -1 Negative-Mark Killers"}
            </h2>
          </div>
          <div className="space-y-3">
            {leaf.ncertTraps.map((rawItem, idx) => {
              const item = typeof rawItem === "string" ? { trap: rawItem, fix: "" } : rawItem;
              return (
                <div key={idx} className="rounded-2xl bg-white border border-rose-100 p-4">
                  <div className="text-sm font-bold text-rose-900">Trap {idx + 1}: {item.trap}</div>
                  {item.fix && (
                    <div className="mt-1.5 flex items-start gap-2 text-sm text-emerald-900">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      <span>{item.fix}</span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      )}

      <WorkedQuestionsBlock questions={leaf.workedQuestions || []} isHi={isHi} />
      <FlashcardsDeck flashcards={leaf.flashcards || []} isHi={isHi} />

      {bTermsRows?.length > 1 && (
        <section>
          <h2 className="text-2xl font-black text-[#0f172a] mb-2">
            {isHi ? "द्विभाषी शब्दावली (EN ↔ HI Key Terms)" : "Bilingual EN ↔ HI Key Terms Strip"}
          </h2>
          {renderTable(bTermsRows, `${leaf.slug}-bi`)}
        </section>
      )}
    </div>
  );
}
