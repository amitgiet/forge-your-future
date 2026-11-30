# Frontend Spec — Story 3: Fix True-False Blank Options, Match Columns, and Test Report

**Execution Batch:** Batch 1 (Parallel Agent 3 — file-disjoint)  
**Parity References (`client-app-v2`):**
- `/home/bharatkumarkhati/projects/client-app-v2/src/lib/questionNormalization.ts` (`trimTrailingEmptyOptions` at L206–212, `getOptionsArray` at L214–233, `getCorrectOptionIndex` at L702+)
- `/home/bharatkumarkhati/projects/client-app-v2/src/components/questions/MatchColumnRenderer.tsx` (side-by-side 2-column List-I / List-II matrix & interactive layout)
- `/home/bharatkumarkhati/projects/client-app-v2/app/(auth)/test/report/[attemptId].tsx` (clean borders, no AIR Prediction / Percentile / Diagnostic Focus clutter)

---

## Locked Target Files & Exact Edits

1. **`src/lib/questionNormalization.ts`**
   - Port `trimTrailingEmptyOptions(options: string[]): string[]` from `client-app-v2/src/lib/questionNormalization.ts:206-212` and export it for reuse in players/reports.
   - Apply `trimTrailingEmptyOptions` inside `getOptionsArray` (L206–220) for `typeData.options`, array `options`, and `{ A, B, C, D }` object `options` so 2-option True/False questions yield length 2 instead of `["True", "False", "", ""]`.
   - Verify `getCorrectOptionIndex` (L702+) resolves explicit `correctOption` (`A`/`B`/`C`/`D` or numeric index) before text fallback.

2. **`src/components/questions/MatchColumnRenderer.tsx`**
   - Ensure both matrix-view (`w-[46%]` / `w-[52%]` at L58–71) and interactive tap-to-pair view use a side-by-side 2-column layout (`grid-cols-2` / flex row with List-I on left and List-II on right) at **all** viewport widths including `375px` mobile (never stacking List-II underneath List-I). Align interaction logic with `client-app-v2/src/components/questions/MatchColumnRenderer.tsx`.

3. **`src/components/QuestionRenderer.tsx`**
   - Around L142–155, filter/trim trailing empty options via `trimTrailingEmptyOptions` (and skip empty option text entries while preserving original option index letter if sparse) so blank C/D options never render.

4. **`src/components/NTATestPlayer.tsx`**
   - In `MCQRenderer` (L117–135), skip options where `!String(opt || '').trim()` (or use trimmed options) so True/False renders only A & B.
   - In `MatchRenderer` (L174), change `className="grid gap-3 md:grid-cols-2"` to `className="grid grid-cols-2 gap-2.5 sm:gap-3"` so List-I and List-II stay side-by-side on mobile web (`375px`) and desktop (`1280px+`).

5. **`src/components/QuizPlayer.tsx`**
   - Around L365 & L403, apply `trimTrailingEmptyOptions` / skip blank option strings when rendering live choices and review options.

6. **`src/pages/QuizSession.tsx`**
   - In `normalizeQuestion` (L135–181), trim trailing empty strings from `options` (`trimTrailingEmptyOptions`) and skip empty options in render loop (L620).

7. **`src/pages/QuizResults.tsx`**
   - Trim/skip empty option entries in question review rendering so blank C/D options never show.

8. **`src/pages/TestReport.tsx`**
   - In `getOptionsList` (L85–119), wrap return values with `trimTrailingEmptyOptions(...)` and skip empty options in review cards (L520, L587, L793).
   - Remove `Percentile` badge (`results?.percentile` block at L922–926), and ensure zero `AIR Prediction` or `Diagnostic Focus Required` cards exist.
   - Replace `border-0` on hero `Card` (L905) with `border border-border` and ensure all report cards have visible `border border-border` outlines.
   - Fix Weak Topics `Fix` navigation (L1215) from `/start-practice?subject=...&topic=...` (404) to `/app/start-practice?subject=${encodeURIComponent(area.subject || '')}&topic=${encodeURIComponent(area.chapter || '')}&mode=test`.

---

## Verification Commands
```bash
cd /home/bharatkumarkhati/projects/forge-your-future
npx tsc --noEmit
npm run build
```
