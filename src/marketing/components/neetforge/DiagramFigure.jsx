import React from "react";
import { Maximize2 } from "lucide-react";
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from "@/components/ui/dialog";

// Inline SVG diagram with a full-screen zoom view; small labels are unreadable at phone width otherwise.
export default function DiagramFigure({ diagram, isHi }) {
  if (!diagram) return null;
  const zoomLabel = isHi ? "ज़ूम करें" : "Tap to zoom";

  return (
    <figure className="my-6 rounded-[12px] border border-slate-200 bg-white p-4 sm:p-6 shadow-sm">
      <div className="flex items-start justify-between gap-3 mb-3">
        <div className="text-sm font-black text-[#0f172a]">{diagram.title}</div>
        <Dialog>
          <DialogTrigger asChild>
            <button
              type="button"
              className="shrink-0 inline-flex items-center gap-1.5 rounded-[6px] border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-semibold text-blue-700 hover:border-blue-300"
            >
              <Maximize2 className="w-3.5 h-3.5" /> {zoomLabel}
            </button>
          </DialogTrigger>
          <DialogContent className="max-w-[min(96vw,1100px)] w-[96vw] max-h-[92vh] p-3 sm:p-5 overflow-hidden flex flex-col">
            <DialogTitle className="text-sm font-black pr-8">{diagram.title}</DialogTitle>
            <div
              className="overflow-auto flex-1 rounded-[12px] [&>svg]:min-w-[900px] [&>svg]:w-full [&>svg]:h-auto"
              dangerouslySetInnerHTML={{ __html: diagram.svg }}
            />
            <p className="text-[11px] text-slate-500 sm:hidden">{isHi ? "दाएँ-बाएँ स्क्रॉल करें" : "Scroll sideways to see the full diagram"}</p>
          </DialogContent>
        </Dialog>
      </div>
      <div
        className="w-full overflow-x-auto flex justify-center [&>svg]:max-w-full [&>svg]:h-auto"
        dangerouslySetInnerHTML={{ __html: diagram.svg }}
      />
      <figcaption className="mt-3 text-xs text-slate-500 leading-relaxed text-center">{diagram.caption}</figcaption>
    </figure>
  );
}
