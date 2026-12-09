import React, { useEffect, useRef, useState } from "react";
import { ArrowUp, ChevronDown, ListOrdered } from "lucide-react";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";

// Fallback height of the fixed NeetNavbar; the real value is measured, since it changes across breakpoints.
const NAV_FALLBACK = 68;
const BAR_HEIGHT = 60;

const navHeight = () => document.querySelector("nav.fixed")?.getBoundingClientRect().height || NAV_FALLBACK;

const slugify = (text, used) => {
  const base =
    String(text)
      .toLowerCase()
      .replace(/[^\p{L}\p{N}]+/gu, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 60) || "section";
  let id = base;
  for (let n = 2; used.has(id); n++) id = `${base}-${n}`;
  used.add(id);
  return id;
};

// Reads the h2 headings rendered inside `rootRef` (skipping anything under [data-toc-skip]),
// gives them ids, and tracks which one is being read plus overall reading progress.
function useArticleHeadings(rootRef, routeKey) {
  const [headings, setHeadings] = useState([]);
  const [activeId, setActiveId] = useState(null);
  const [progress, setProgress] = useState(0);
  const [navH, setNavH] = useState(NAV_FALLBACK);
  const [contentBottom, setContentBottom] = useState(Infinity);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return undefined;

    let nav = navHeight();
    setNavH(nav);
    const used = new Set();
    const els = [...root.querySelectorAll("h2")].filter((el) => !el.closest("[data-toc-skip]"));
    const items = els.map((el) => {
      if (!el.id) el.id = slugify(el.textContent, used);
      else used.add(el.id);
      el.style.scrollMarginTop = `${nav + BAR_HEIGHT}px`;
      return { id: el.id, text: el.textContent.trim() };
    });
    setHeadings(items);
    setActiveId(items[0]?.id ?? null);

    // Active heading = the last one whose top has passed the reading line just under the sticky bars.
    let frame = 0;
    const update = () => {
      frame = 0;
      const line = nav + BAR_HEIGHT + 8;
      let current = items[0]?.id ?? null;
      for (const el of els) {
        if (el.getBoundingClientRect().top - line <= 0) current = el.id;
        else break;
      }
      setActiveId(current);

      const rect = root.getBoundingClientRect();
      setContentBottom(rect.bottom);
      const total = rect.height - window.innerHeight + nav;
      setProgress(total > 0 ? Math.min(1, Math.max(0, (nav - rect.top) / total)) : 1);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    const onResize = () => {
      nav = navHeight();
      setNavH(nav);
      els.forEach((el) => (el.style.scrollMarginTop = `${nav + BAR_HEIGHT}px`));
      onScroll();
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [rootRef, routeKey]);

  return { headings, activeId, progress, navH, contentBottom };
}

const scrollToId = (id) => {
  const el = document.getElementById(id);
  if (!el) return;
  el.scrollIntoView({ behavior: "smooth", block: "start" });
  history.replaceState(null, "", `#${id}`);
};

/** Mobile/tablet: sticky "current section" bar with progress, opening a bottom sheet of sections. */
function ReadingBar({ headings, activeId, progress, navH, isHi }) {
  const [open, setOpen] = useState(false);
  // Where to go once the sheet has fully closed; scrolling earlier is undone by the sheet's scroll lock.
  const pendingTarget = useRef(null);
  const closeAndGo = (target) => {
    pendingTarget.current = target;
    setOpen(false);
  };

  const activeIndex = Math.max(0, headings.findIndex((h) => h.id === activeId));
  const active = headings[activeIndex];

  return (
    <div className="xl:hidden sticky z-40 -mx-5 mb-6" style={{ top: navH }} data-toc-skip>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="w-full flex items-center gap-3 bg-white/95 backdrop-blur border-y border-slate-200 px-5 py-2.5 text-left"
        aria-label={isHi ? "इस पेज के सेक्शन खोलें" : "Open sections on this page"}
      >
        <ListOrdered className="w-4 h-4 text-blue-600 shrink-0" />
        <span className="min-w-0 flex-1">
          <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">
            {isHi ? "इस पेज पर" : "On this page"} · {activeIndex + 1}/{headings.length}
          </span>
          <span className="block truncate text-sm font-semibold text-[#0f172a]">{active?.text}</span>
        </span>
        <ChevronDown className="w-4 h-4 text-slate-500 shrink-0" />
      </button>
      <div className="h-0.5 bg-slate-100">
        <div className="h-full bg-blue-600 transition-[width] duration-150" style={{ width: `${progress * 100}%` }} />
      </div>

      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent
          side="bottom"
          className="max-h-[75vh] overflow-y-auto rounded-t-[12px] px-5 pb-8"
          onCloseAutoFocus={(e) => {
            const target = pendingTarget.current;
            pendingTarget.current = null;
            if (!target) return;
            e.preventDefault();
            if (target === "top") window.scrollTo({ top: 0, behavior: "smooth" });
            else scrollToId(target);
          }}
        >
          <SheetHeader className="text-left">
            <SheetTitle>{isHi ? "इस पेज पर" : "On this page"}</SheetTitle>
          </SheetHeader>
          <ol className="mt-4 space-y-1">
            {headings.map((h, i) => {
              const isActive = h.id === activeId;
              return (
                <li key={h.id}>
                  <button
                    type="button"
                    onClick={() => closeAndGo(h.id)}
                    className={`w-full flex items-start gap-3 rounded-[12px] px-3 py-2.5 text-left text-sm transition ${
                      isActive ? "bg-blue-50 text-blue-700 font-bold" : "text-slate-700 hover:bg-slate-50"
                    }`}
                  >
                    <span className={`mt-0.5 w-5 shrink-0 text-xs font-bold ${isActive ? "text-blue-600" : "text-slate-400"}`}>{i + 1}</span>
                    <span>{h.text}</span>
                  </button>
                </li>
              );
            })}
          </ol>
          <button
            type="button"
            onClick={() => closeAndGo("top")}
            className="mt-4 inline-flex items-center gap-1.5 px-3 text-sm font-semibold text-blue-600"
          >
            <ArrowUp className="w-4 h-4" /> {isHi ? "ऊपर जाएँ" : "Back to top"}
          </button>
        </SheetContent>
      </Sheet>
    </div>
  );
}

/** Desktop (xl+): fixed dot rail beside the article column, highlighting the section being read. */
function ReadingRail({ headings, activeId, progress, contentBottom, isHi }) {
  const railRef = useRef(null);
  // The rail is fixed, so once the article has scrolled past its bottom edge it would sit over the footer.
  const railBottom = railRef.current?.getBoundingClientRect().bottom ?? 0;
  const pastArticle = contentBottom < railBottom + 24;

  return (
    <aside
      ref={railRef}
      className={`hidden xl:block fixed top-28 w-52 max-h-[calc(100vh-8rem)] overflow-y-auto transition-opacity duration-200 ${
        pastArticle ? "opacity-0 pointer-events-none" : "opacity-100"
      }`}
      aria-hidden={pastArticle || undefined}
      style={{ left: "calc(50% + 25.5rem)" }}
      aria-label={isHi ? "इस पेज पर" : "On this page"}
      data-toc-skip
    >
      <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-3">
        {isHi ? "इस पेज पर" : "On this page"} · {Math.round(progress * 100)}%
      </div>
      <ol className="relative ml-1.5 border-l border-slate-200">
        {headings.map((h) => {
          const isActive = h.id === activeId;
          return (
            <li key={h.id} className="relative">
              <span
                className={`absolute -left-[5px] top-[9px] h-2.5 w-2.5 rounded-full border-2 transition ${
                  isActive ? "border-blue-600 bg-blue-600 scale-110" : "border-slate-300 bg-white"
                }`}
                aria-hidden="true"
              />
              <a
                href={`#${h.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  scrollToId(h.id);
                }}
                className={`block py-1.5 pl-4 text-[13px] leading-snug transition ${
                  isActive ? "font-bold text-blue-700" : "text-slate-500 hover:text-slate-900"
                }`}
              >
                {h.text}
              </a>
            </li>
          );
        })}
      </ol>
      <button
        type="button"
        onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
        className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-blue-600"
      >
        <ArrowUp className="w-3.5 h-3.5" /> {isHi ? "ऊपर जाएँ" : "Back to top"}
      </button>
    </aside>
  );
}

/** Section navigation for long marketing articles; renders nothing for pages with fewer than 3 sections. */
export default function ReadingNav({ rootRef, routeKey, isHi }) {
  const state = useArticleHeadings(rootRef, routeKey);
  if (state.headings.length < 3) return null;
  return (
    <>
      <ReadingBar {...state} isHi={isHi} />
      <ReadingRail {...state} isHi={isHi} />
    </>
  );
}
