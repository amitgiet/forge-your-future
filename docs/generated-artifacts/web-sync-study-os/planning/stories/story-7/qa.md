# QA Spec — Story 7: Sync Secondary Study Pages with Context and Searchable Pickers

## Acceptance Checks
- **AC-WS007-01:** Inspect `NCERTSearch.tsx` and `TestSeries.tsx` DOM: confirm zero `<select>` elements remain for subject/class/coaching filters and `<TaxonomyPopoverOrSheet />` search narrows options on both `375px` and `1280px`. Confirm `TestSeries.tsx` series link navigates to `/app/tests/:series`.
- **AC-WS007-02:** Select `Physics` via `SubjectContextBar` on `Analytics`, `DoubtForum`, `Revision`, `NCERTSearch`, `TestSeries`, or `QuizStart`, then navigate across the other pages: confirm each initializes with `physics` from `StudyContext`. Open `/app/create-learning-path` and confirm only `physics`, `chemistry`, `biology` appear (no `mathematics`).

## Regression Checks
- Verify `npx tsc --noEmit` and `npm run build` exit `0`.
