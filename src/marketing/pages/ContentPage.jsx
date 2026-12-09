import React, { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { AlertTriangle, ArrowRight, Calculator, ChevronRight, Clock, Layers } from "lucide-react";
import LandingLayout from "../components/neetforge/LandingLayout";
import Seo from "../components/Seo";
import NotFound from "../../pages/NotFound";
import TopicCheckerWidget from "../components/neetforge/TopicCheckerWidget";
import LeafSections from "../components/neetforge/LeafSections";
import ReadingNav from "../components/neetforge/ReadingNav";
import DataTable from "../components/neetforge/DataTable";
import DiagramFigure from "../components/neetforge/DiagramFigure";

// Page data lives in /__content<path>.json (see src/marketing/content/pageData.js), so this bundle stays small
// and each visit downloads only the page being read. Fetched pages are kept for back/forward navigation.
const pageDataCache = new Map();

// status: "loading" | "ready" | "missing" (no such page: 404) | "error" (network or server problem: retry).
function usePageData(path) {
  const cached = pageDataCache.get(path);
  const [state, setState] = useState(() => ({ path, attempt: 0, data: cached ?? null, status: cached ? "ready" : "loading" }));
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (pageDataCache.has(path)) {
      setState({ path, attempt, data: pageDataCache.get(path), status: "ready" });
      return undefined;
    }
    let cancelled = false;
    setState({ path, attempt, data: null, status: "loading" });
    fetch(`/__content${path}.json`)
      .then((res) => {
        // A static host may answer an unknown path with its HTML fallback instead of a 404.
        const isJson = (res.headers.get("content-type") || "").includes("json");
        if (res.status === 404 || (res.ok && !isJson)) return { missing: true };
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then((data) => {
        if (cancelled) return;
        if (data.missing) {
          setState({ path, attempt, data: null, status: "missing" });
          return;
        }
        pageDataCache.set(path, data);
        setState({ path, attempt, data, status: "ready" });
      })
      .catch(() => {
        if (!cancelled) setState({ path, attempt, data: null, status: "error" });
      });
    return () => {
      cancelled = true;
    };
  }, [path, attempt]);

  const current = state.path === path && state.attempt === attempt ? state : { data: null, status: "loading" };
  return { ...current, retry: () => setAttempt((n) => n + 1) };
}

const LoadError = ({ onRetry }) => (
  <LandingLayout>
    <div className="pt-28 pb-24 bg-white">
      <div className="max-w-md mx-auto px-5 text-center">
        <h1 className="text-2xl font-black text-[#0f172a]">Couldn&rsquo;t load this page</h1>
        <p className="mt-2 text-sm text-slate-600">Check your internet connection and try again.</p>
        <button
          type="button"
          onClick={onRetry}
          className="mt-6 inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-bold px-6 py-3 rounded-[8px] text-sm transition"
        >
          Try again
        </button>
      </div>
    </div>
  </LandingLayout>
);

const PageSkeleton = () => (
  <LandingLayout>
    <div className="pt-28 pb-16 bg-white" aria-busy="true">
      <div className="max-w-3xl mx-auto px-5 animate-pulse">
        <div className="h-3 w-48 rounded bg-slate-200 mb-6" />
        <div className="h-5 w-32 rounded-full bg-slate-200 mb-4" />
        <div className="h-8 w-full rounded bg-slate-200 mb-3" />
        <div className="h-8 w-2/3 rounded bg-slate-200 mb-8" />
        <div className="h-28 w-full rounded-[12px] bg-slate-100 mb-6" />
        <div className="space-y-3">
          <div className="h-4 w-full rounded bg-slate-100" />
          <div className="h-4 w-11/12 rounded bg-slate-100" />
          <div className="h-4 w-4/5 rounded bg-slate-100" />
        </div>
      </div>
    </div>
  </LandingLayout>
);

const INLINE = /(\*\*[^*]+\*\*|\*[^*\n]+\*|\[[^\]]+\]\([^)]+\))/g;

const Inline = ({ text }) =>
  String(text)
    .split(INLINE)
    .map((part, i) => {
      const bold = part.match(/^\*\*([^*]+)\*\*$/);
      if (bold) return <strong key={i} className="font-semibold text-[#0f172a]">{bold[1]}</strong>;
      const italic = part.match(/^\*([^*]+)\*$/);
      if (italic) return <em key={i} className="italic">{italic[1]}</em>;
      const link = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
      if (link) {
        return link[2].startsWith("/") ? (
          <Link key={i} to={link[2]} className="text-blue-600 font-medium hover:underline">
            {link[1]}
          </Link>
        ) : (
          <a key={i} href={link[2]} className="text-blue-600 font-medium hover:underline">
            {link[1]}
          </a>
        );
      }
      return <React.Fragment key={i}>{part}</React.Fragment>;
    });

const Block = ({ b }) => {
  switch (b.type) {
    case "h2":
      return <h2 className="text-xl sm:text-2xl font-black text-[#0f172a] mt-10 mb-3">{b.text}</h2>;
    case "h3":
      return <h3 className="text-lg font-bold text-[#0f172a] mt-6 mb-2">{b.text}</h3>;
    case "ul":
      return (
        <ul className="list-disc pl-6 space-y-1.5 text-gray-600 leading-relaxed mb-4">
          {b.items.map((it, i) => (
            <li key={i}>
              <Inline text={it} />
            </li>
          ))}
        </ul>
      );
    case "tip":
      return (
        <div className="my-5 rounded-[8px] border border-blue-100 bg-blue-50 px-5 py-4 text-sm text-blue-900 leading-relaxed">
          <Inline text={b.text} />
        </div>
      );
    case "table":
      return <DataTable rows={b.rows} renderCell={(c) => <Inline text={c} />} />;
    default:
      return (
        <p className="text-gray-600 leading-relaxed mb-4">
          <Inline text={b.text} />
        </p>
      );
  }
};

export default function ContentPage() {
  const { pathname } = useLocation();
  const contentRef = useRef(null);
  const path = pathname.length > 1 ? pathname.replace(/\/$/, "") : pathname;

  const { data, status, retry } = usePageData(path);

  if (status === "missing") return <NotFound />;
  if (status === "error") return <LoadError onRetry={retry} />;
  if (!data) return <PageSkeleton />;

  const { page, schema, diagrams } = data;

  const isHi = page.lang === "hi";
  const ctaPath = page.cta?.appPath || page.leaf?.cta?.appPath || "/app";
  // Data labels end with "in/on NEETFORGE Q-Bank", which wraps the button onto two lines on phones.
  const ctaLabel = (page.cta?.label || page.leaf?.cta?.label || (isHi ? "फ्री में शुरू करें" : "Practise in Q-Bank Free")).replace(
    /\s+(in|on) NEETFORGE Q-Bank$/,
    ""
  );
  const leafDiagram = page.leaf?.diagramId ? diagrams[page.leaf.diagramId] : null;
  const pageDiagrams = (page.diagramIds || []).map((id) => diagrams[id]).filter(Boolean);

  return (
    <LandingLayout>
      <Seo title={page.title} description={page.description} canonicalPath={page.path} schema={schema} lang={page.lang || "en"} />
      <article lang={page.lang || "en"} className="pt-28 pb-16 bg-white">
        <div ref={contentRef} className="max-w-3xl mx-auto px-5">
          <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1 text-xs text-gray-400 mb-5">
            {page.breadcrumbs.map((b, i) => (
              <React.Fragment key={`${b.path}-${i}`}>
                {i > 0 && <ChevronRight className="w-3 h-3" />}
                {i === page.breadcrumbs.length - 1 ? (
                  <span className="text-gray-500">{b.name}</span>
                ) : (
                  <Link to={b.path} className="hover:text-blue-600">
                    {b.name}
                  </Link>
                )}
              </React.Fragment>
            ))}
          </nav>

          <div className="flex flex-wrap items-center gap-2 mb-3">
            {page.category && (
              <span className="inline-block bg-blue-50 text-blue-600 text-xs font-bold px-3 py-1 rounded-[6px] uppercase tracking-wider">
                {page.category}
              </span>
            )}
            {(page.topicBadge || page.leaf?.tier) &&
              !String(page.category || "").toLowerCase().includes(String(page.topicBadge || page.leaf?.tier).toLowerCase()) && (
              <span className="inline-block bg-amber-50 text-amber-700 border border-amber-200 text-xs font-bold px-3 py-1 rounded-[6px]">
                {page.topicBadge || page.leaf.tier}
              </span>
            )}
          </div>

          <h1 className="text-[26px] sm:text-3xl md:text-4xl font-black text-[#0f172a] leading-tight mb-3">{page.h1}</h1>

          {page.readMins && (
            <p className="flex items-center gap-1.5 text-xs text-gray-400 mb-6">
              <Clock className="w-3.5 h-3.5" /> {page.readMins} {isHi ? "मिनट पढ़ें" : "min read"} · {isHi ? "अपडेट" : "Updated"} {page.modified}
            </p>
          )}

          <ReadingNav rootRef={contentRef} routeKey={page.path} isHi={isHi} />

          {page.chapterMeta && (
            <div className="mb-8 space-y-4">
              <div className="rounded-[8px] border border-slate-200 bg-slate-50 p-4 sm:p-5">
                <div className="text-xs font-bold uppercase tracking-wider text-blue-700 mb-1">
                  {page.chapterMeta.nmcUnit}
                </div>
                <p className="text-sm text-slate-700 leading-relaxed">{page.chapterMeta.scopeNote}</p>
                {page.chapterMeta.excludedSubtopics && page.chapterMeta.excludedSubtopics !== "None" && (
                  <div className="mt-3 flex items-start gap-2 rounded-[12px] bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-xs text-rose-900">
                    <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                    <span>
                      <strong>Excluded from NEET 2027 (Do Not Study):</strong> {page.chapterMeta.excludedSubtopics}
                    </span>
                  </div>
                )}
              </div>

              {page.childLeaves?.length > 0 && (
                <div className="rounded-[8px] border border-blue-200 bg-blue-50/40 p-5">
                  <div className="flex items-center gap-2 text-sm font-black text-[#0f172a] mb-3">
                    <Layers className="w-4 h-4 text-blue-600" />
                    High-Yield Subtopic Clarity Guides &amp; NCERT Trap Notes
                  </div>
                  <div className="grid gap-2.5">
                    {page.childLeaves.map((child) => (
                      <Link
                        key={child.path}
                        to={child.path}
                        className="flex items-center justify-between gap-3 rounded-[12px] border border-blue-100 bg-white px-4 py-3 hover:border-blue-300 transition"
                      >
                        <div>
                          <div className="text-xs font-bold text-blue-600">{child.tier}</div>
                          <div className="text-sm font-bold text-[#0f172a]">{child.h1}</div>
                        </div>
                        <ArrowRight className="w-4 h-4 text-blue-600 shrink-0" />
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {page.hasTopicChecker && (
            <TopicCheckerWidget items={page.checkerItems || []} />
          )}

          {page.leaf ? (
            <LeafSections page={page} diagram={leafDiagram} />
          ) : (
            <>
              {page.blocks?.map((b, i) => (
                <Block key={i} b={b} />
              ))}
              {pageDiagrams.map((diag, idx) => (
                <DiagramFigure key={idx} diagram={diag} isHi={isHi} />
              ))}
            </>
          )}

          {page.faqs?.length > 0 && (
            <section className="mt-12">
              <h2 className="text-xl sm:text-2xl font-black text-[#0f172a] mb-4">
                {isHi ? "अक्सर पूछे जाने वाले प्रश्न" : "Frequently asked questions"}
              </h2>
              <div className="space-y-3">
                {page.faqs.map((f) => (
                  <div key={f.q} className="rounded-[8px] border border-gray-100 p-5">
                    <h3 className="font-bold text-[#0f172a] mb-1">{f.q}</h3>
                    <p className="text-sm text-gray-500 leading-relaxed">{f.a}</p>
                  </div>
                ))}
              </div>
            </section>
          )}

          <div className="mt-12 rounded-[12px] bg-[#0f172a] p-6 sm:p-8 text-center text-white" data-toc-skip>
            <h2 className="text-xl font-black mb-2">
              {isHi ? "आज ही अभ्यास शुरू करें" : "Turn clarity into NEET 2027 marks"}
            </h2>
            <p className="text-slate-300 text-sm mb-6 max-w-xl mx-auto">
              {isHi
                ? "NEETFORGE पर 38,000+ NEET MCQ, 344+ NTA-पैटर्न टेस्ट और NeuronZ स्पेस्ड रिवीजन — मुफ़्त शुरुआत।"
                : "Practice chapter-wise NCERT MCQs, take 180-question timed NTA mocks, and lock formulas with NeuronZ spaced repetition."}
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3">
              <Link
                to={ctaPath}
                className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-bold px-6 py-3 rounded-[8px] text-sm transition"
              >
                {ctaLabel} <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/neet-mock-tests"
                className="inline-flex items-center gap-2 bg-white/10 hover:bg-white/20 text-white font-semibold px-5 py-3 rounded-[8px] text-sm transition"
              >
                {isHi ? "NTA मॉक टेस्ट" : "344+ NTA Mock Tests"}
              </Link>
              <Link
                to="/neet-marks-calculator"
                className="inline-flex items-center gap-1.5 bg-white/10 hover:bg-white/20 text-white font-semibold px-5 py-3 rounded-[8px] text-sm transition"
              >
                <Calculator className="w-4 h-4" />
                {isHi ? "मार्क्स कैलकुलेटर" : "NEET Marks Calculator"}
              </Link>
            </div>
          </div>
        </div>
      </article>
    </LandingLayout>
  );
}
