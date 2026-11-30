# QA Spec — Story 4: Create Subject Normalizer, Study Context, and Standard Pickers

## Acceptance Checks
- **AC-WS004-01:** Verify `normalizeSubject` maps `'Botany'` -> `biology` + `botany`, `'Zoology'` -> `biology` + `zoology`, `'BIO'` -> `biology` + `all`, `'Physics'` -> `physics`, `'mathematics'` -> `null`, and `normalizeChapterKey` normalizes whitespace/casing/punctuation consistently.
- **AC-WS004-02:** Change `activeSubject`, `activeBioSub`, `activeClass`, and `lastChapterBySubject` via `useStudy()`, reload the page, and verify `localStorage['study_os_context']` restores state accurately; verify corrupt JSON falls back cleanly without crashing.
- **AC-WS004-03:** Verify `<SubjectContextBar />` expands `All Biology | Botany | Zoology` when Biology is active, and `<TaxonomyPopoverOrSheet />` renders `Popover` on `1280px` desktop and `Sheet` on `375px` mobile with instant `Command` search filtering.

## Regression Checks
- Verify `npx tsc --noEmit` and `npm run build` exit `0`.
