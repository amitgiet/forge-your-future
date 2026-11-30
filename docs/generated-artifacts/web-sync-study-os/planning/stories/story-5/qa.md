# QA Spec — Story 5: Build Unified Learn Hub Merging Toppers and Chapter Resources

## Acceptance Checks
- **AC-WS005-01:** Navigate to `/app/learn`, choose a subject in `<SubjectContextBar />` and a chapter in `<TaxonomyPopoverOrSheet />`, and switch across all 6 tabs (`NCERT`, `Notes & Toppers`, `Formulas`, `Flashcards`, `PYQs`, `Q-Bank`) verifying chapter selection persists across tabs.
- **AC-WS005-02:** Simulate rejection on one of `/chapter-resources/*` or `/curriculum/reactions/*` in `Notes & Toppers`: verify `Promise.allSettled` still renders the healthy source without blanking or throwing.
- **AC-WS005-03:** On `/app/pyq-marked-ncert` and `/app/learn` PYQs tab, select `Biology` and toggle `All Biology`, `Botany`, `Zoology`: verify Botany & Zoology topics filter cleanly under canonical `biology`; verify legacy routes (`/app/curriculum-browser`, `/app/formula-cards`, `/app/pyq-marked-ncert`, `/app/toppers-essentials`, `/app/ncert-search`) all resolve without 404.

## Regression Checks
- Verify `npx tsc --noEmit` and `npm run build` exit `0`.
