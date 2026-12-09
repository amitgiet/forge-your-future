import React, { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Search, CheckCircle2, AlertTriangle, XCircle, ArrowRight } from "lucide-react";

const STATUS_STYLES = {
  Included: {
    badge: "bg-emerald-50 text-emerald-700 border-emerald-200",
    Icon: CheckCircle2,
  },
  "NMC Gap (In Syllabus, Cut/Missing in NCERT)": {
    badge: "bg-amber-50 text-amber-800 border-amber-200",
    Icon: AlertTriangle,
  },
  Deleted: {
    badge: "bg-rose-50 text-rose-700 border-rose-200",
    Icon: XCircle,
  },
};

export default function TopicCheckerWidget({ items = [] }) {
  const [query, setQuery] = useState("");
  const [subject, setSubject] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((item) => {
      if (subject !== "All" && item.subject !== subject) return false;
      if (statusFilter === "Deleted" && item.status !== "Deleted") return false;
      if (statusFilter === "NMC Gap" && !item.status.startsWith("NMC Gap")) return false;
      if (statusFilter === "Included" && item.status !== "Included") return false;
      if (!q) return true;
      return (
        item.topic.toLowerCase().includes(q) ||
        (item.unit || "").toLowerCase().includes(q) ||
        (item.actionNote || "").toLowerCase().includes(q)
      );
    });
  }, [items, query, subject, statusFilter]);

  if (!items.length) return null;

  return (
    <section className="my-8 rounded-[12px] border border-slate-200 bg-slate-50/70 p-5 sm:p-6">
      <div className="mb-4">
        <span className="inline-block rounded-[6px] bg-blue-100 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-blue-800">
          Interactive NEET 2027 Topic Checker
        </span>
        <h2 className="mt-2 text-xl sm:text-2xl font-black text-[#0f172a]">
          Is This Topic in NEET 2027?
        </h2>
        <p className="text-sm text-slate-600 mt-1">
          Search any controversial or NCERT-deleted topic to check its NMC syllabus status immediately.
        </p>
      </div>

      <div className="flex flex-col sm:flex-row gap-3 mb-4">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search e.g. Radioactivity, Salt Analysis, Cockroach, Transistors..."
            className="w-full rounded-[12px] border border-slate-200 bg-white pl-10 pr-4 py-2.5 text-sm text-[#0f172a] focus:outline-none focus:ring-2 focus:ring-blue-300"
          />
        </div>
        <div className="flex flex-wrap gap-1.5">
          {["All", "Physics", "Chemistry", "Biology"].map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setSubject(s)}
              className={`px-3 py-2 rounded-[12px] text-xs font-bold border transition ${
                subject === s
                  ? "bg-[#0f172a] text-white border-[#0f172a]"
                  : "bg-white text-slate-600 border-slate-200 hover:border-blue-300"
              }`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      <div className="flex flex-wrap gap-1.5 mb-5">
        {["All", "NMC Gap", "Deleted", "Included"].map((st) => (
          <button
            key={st}
            type="button"
            onClick={() => setStatusFilter(st)}
            className={`px-3 py-1.5 rounded-[8px] text-xs font-semibold border transition ${
              statusFilter === st
                ? "bg-blue-600 text-white border-blue-600"
                : "bg-white text-slate-600 border-slate-200 hover:border-blue-300"
            }`}
          >
            {st === "NMC Gap" ? "NMC-Only (Not in New NCERT)" : st}
          </button>
        ))}
        <span className="ml-auto text-xs text-slate-500 self-center font-medium">
          Showing {filtered.length} of {items.length} topics
        </span>
      </div>

      <div className="space-y-2.5 max-h-[460px] overflow-y-auto pr-1">
        {filtered.map((item) => {
          const style = STATUS_STYLES[item.status] || STATUS_STYLES.Included;
          const Icon = style.Icon;
          return (
            <div
              key={`${item.subject}-${item.topic}`}
              className="rounded-[8px] border border-slate-200 bg-white p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-bold uppercase tracking-wide text-slate-400">
                    {item.subject} {item.unit ? `• ${item.unit}` : ""}
                  </span>
                  <span className={`inline-flex items-center gap-1 rounded-[6px] border px-2.5 py-0.5 text-[11px] font-bold ${style.badge}`}>
                    <Icon className="w-3 h-3" />
                    {item.status}
                  </span>
                </div>
                <h3 className="text-sm sm:text-base font-bold text-[#0f172a]">{item.topic}</h3>
                {item.actionNote && (
                  <p className="text-xs text-slate-600 leading-relaxed">{item.actionNote}</p>
                )}
              </div>
              {item.link && (
                <Link
                  to={item.link}
                  className="shrink-0 inline-flex items-center gap-1.5 rounded-[12px] bg-blue-50 px-3 py-2 text-xs font-bold text-blue-700 hover:bg-blue-100 transition"
                >
                  Open Guide <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              )}
            </div>
          );
        })}
        {filtered.length === 0 && (
          <p className="text-sm text-slate-500 text-center py-6 bg-white rounded-[8px] border border-slate-200">
            No matching topics found. Try clearing your filters or searching the chapter name.
          </p>
        )}
      </div>
    </section>
  );
}
