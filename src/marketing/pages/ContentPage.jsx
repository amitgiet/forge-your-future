import React, { useMemo } from "react";
import { Link, useLocation } from "react-router-dom";
import { ArrowRight, ChevronRight, Clock } from "lucide-react";
import LandingLayout from "../components/neetforge/LandingLayout";
import Seo from "../components/Seo";
import NotFound from "../../pages/NotFound";
import chapters from "../content/chapters.json";
import { getAllContentPages, buildPageSchema } from "../content/site.js";

const pageMap = (() => {
  const map = new Map();
  getAllContentPages(chapters).forEach((p) => map.set(p.path, p));
  return map;
})();

// **bold** and [text](url) -> React nodes (same syntax is converted to HTML in scripts/prerender.mjs)
const INLINE = /(\*\*[^*]+\*\*|\[[^\]]+\]\([^)]+\))/g;
const Inline = ({ text }) =>
  text.split(INLINE).map((part, i) => {
    const bold = part.match(/^\*\*([^*]+)\*\*$/);
    if (bold) return <strong key={i} className="font-semibold text-[#0f172a]">{bold[1]}</strong>;
    const link = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
    if (link) {
      return link[2].startsWith("/") ? (
        <Link key={i} to={link[2]} className="text-blue-600 font-medium hover:underline">{link[1]}</Link>
      ) : (
        <a key={i} href={link[2]} className="text-blue-600 font-medium hover:underline">{link[1]}</a>
      );
    }
    return <React.Fragment key={i}>{part}</React.Fragment>;
  });

const Block = ({ b }) => {
  switch (b.type) {
    case "h2":
      return <h2 className="text-2xl font-black text-[#0f172a] mt-10 mb-3">{b.text}</h2>;
    case "h3":
      return <h3 className="text-lg font-bold text-[#0f172a] mt-6 mb-2">{b.text}</h3>;
    case "ul":
      return (
        <ul className="list-disc pl-6 space-y-1.5 text-gray-600 leading-relaxed mb-4">
          {b.items.map((it, i) => <li key={i}><Inline text={it} /></li>)}
        </ul>
      );
    case "tip":
      return (
        <div className="my-5 rounded-2xl border border-blue-100 bg-blue-50 px-5 py-4 text-sm text-blue-900 leading-relaxed">
          <Inline text={b.text} />
        </div>
      );
    case "table":
      return (
        <div className="my-5 overflow-x-auto rounded-2xl border border-gray-100">
          <table className="w-full text-sm text-left">
            <thead className="bg-gray-50 text-[#0f172a]">
              <tr>{b.rows[0].map((c, i) => <th key={i} className="px-4 py-2.5 font-bold">{c}</th>)}</tr>
            </thead>
            <tbody>
              {b.rows.slice(1).map((r, i) => (
                <tr key={i} className="border-t border-gray-100 text-gray-600">
                  {r.map((c, j) => <td key={j} className="px-4 py-2.5">{c}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    default:
      return <p className="text-gray-600 leading-relaxed mb-4"><Inline text={b.text} /></p>;
  }
};

export default function ContentPage() {
  const { pathname } = useLocation();
  const path = pathname.length > 1 ? pathname.replace(/\/$/, "") : pathname;
  const page = pageMap.get(path);
  const schema = useMemo(() => (page ? buildPageSchema(page) : null), [page]);

  if (!page) return <NotFound />;

  const isHi = page.lang === "hi";
  return (
    <LandingLayout>
      <Seo title={page.title} description={page.description} canonicalPath={page.path} schema={schema} />
      <article lang={page.lang || "en"} className="pt-28 pb-16 bg-white">
        <div className="max-w-3xl mx-auto px-5">
          <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1 text-xs text-gray-400 mb-5">
            {page.breadcrumbs.map((b, i) => (
              <React.Fragment key={b.path}>
                {i > 0 && <ChevronRight className="w-3 h-3" />}
                {i === page.breadcrumbs.length - 1 ? <span className="text-gray-500">{b.name}</span> : <Link to={b.path} className="hover:text-blue-600">{b.name}</Link>}
              </React.Fragment>
            ))}
          </nav>
          {page.category && (
            <span className="inline-block bg-blue-50 text-blue-600 text-xs font-bold px-3 py-1 rounded-full mb-3 uppercase tracking-wider">{page.category}</span>
          )}
          <h1 className="text-3xl md:text-4xl font-black text-[#0f172a] leading-tight mb-3">{page.h1}</h1>
          {page.readMins && (
            <p className="flex items-center gap-1.5 text-xs text-gray-400 mb-6">
              <Clock className="w-3.5 h-3.5" /> {page.readMins} {isHi ? "मिनट पढ़ें" : "min read"} · {isHi ? "अपडेट" : "Updated"} {page.modified}
            </p>
          )}

          {page.blocks.map((b, i) => <Block key={i} b={b} />)}

          {page.faqs.length > 0 && (
            <section className="mt-12">
              <h2 className="text-2xl font-black text-[#0f172a] mb-4">{isHi ? "अक्सर पूछे जाने वाले प्रश्न" : "Frequently asked questions"}</h2>
              <div className="space-y-3">
                {page.faqs.map((f) => (
                  <div key={f.q} className="rounded-2xl border border-gray-100 p-5">
                    <h3 className="font-bold text-[#0f172a] mb-1">{f.q}</h3>
                    <p className="text-sm text-gray-500 leading-relaxed">{f.a}</p>
                  </div>
                ))}
              </div>
            </section>
          )}

          <div className="mt-12 rounded-3xl bg-[#0f172a] p-8 text-center text-white">
            <h2 className="text-xl font-black mb-2">{isHi ? "आज ही अभ्यास शुरू करें" : "Start practising today"}</h2>
            <p className="text-slate-300 text-sm mb-5">
              {isHi ? "NEETFORGE पर 38,000+ NEET MCQ, मॉक टेस्ट और स्पेस्ड रिवीजन — मुफ़्त शुरुआत।" : "38,000+ NEET MCQs, NTA-style mocks and spaced revision. Free to start."}
            </p>
            <a href="https://neetforge.in/app" className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-bold px-6 py-3 rounded-2xl">
              {isHi ? "फ्री में शुरू करें" : "Start free"} <ArrowRight className="w-4 h-4" />
            </a>
          </div>
        </div>
      </article>
    </LandingLayout>
  );
}
