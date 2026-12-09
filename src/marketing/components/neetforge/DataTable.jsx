import React from "react";

// Article table that stays a real <table> from `sm` up, and on phones turns each row into a card
// (first cell as the card title, the other cells labelled with their column header).
// Narrow tables (two columns, or three columns of short values such as "Subject | Questions | Marks") fit a
// phone screen, so they keep the plain table layout everywhere. Header cells can wrap, so only body widths count.
const fitsPhone = (rows) => {
  const cols = rows[0].length;
  if (cols <= 2) return true;
  if (cols > 3) return false;
  const widest = rows[0].map((_, c) => Math.max(...rows.slice(1).map((row) => String(row[c] ?? "").length)));
  return widest.reduce((sum, w) => sum + w, 0) <= 40;
};

export default function DataTable({ rows, renderCell = (c) => c }) {
  if (!rows || rows.length < 2) return null;
  const [header, ...body] = rows;
  const stack = !fitsPhone(rows);
  const m = (cls) => (stack ? cls : "");

  return (
    <div className={`my-5 rounded-[8px] border border-slate-200 bg-white ${stack ? "max-sm:border-0 max-sm:bg-transparent sm:overflow-x-auto" : "overflow-x-auto"}`}>
      <table className={`w-full text-sm text-left ${m("max-sm:block")}`}>
        <thead className={`bg-slate-50 text-[#0f172a] border-b border-slate-200 ${m("max-sm:hidden")}`}>
          <tr>
            {header.map((col, i) => (
              <th key={i} className="px-4 py-3 font-bold">
                {col}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className={m("max-sm:block max-sm:space-y-3")}>
          {body.map((row, r) => (
            <tr
              key={r}
              className={`border-t border-slate-100 text-slate-700 align-top ${m(
                "max-sm:block max-sm:rounded-[8px] max-sm:border max-sm:border-slate-200 max-sm:bg-white max-sm:p-4"
              )}`}
            >
              {row.map((cell, c) => (
                <td
                  key={c}
                  className={`px-4 py-2.5 leading-relaxed ${m(
                    c === 0
                      ? "max-sm:block max-sm:p-0 max-sm:pb-2 max-sm:text-base max-sm:font-bold max-sm:text-[#0f172a]"
                      : "max-sm:block max-sm:p-0 max-sm:py-1.5 max-sm:border-t max-sm:border-slate-100"
                  )}`}
                >
                  {stack && c > 0 && (
                    <span className="sm:hidden block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-0.5">
                      {header[c]}
                    </span>
                  )}
                  {renderCell(cell)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
