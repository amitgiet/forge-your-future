# Story 5: Build Unified Learn Hub Merging Toppers and Chapter Resources [Story-5 · unpublished]

**What:** Students explore NCERT, Notes and Toppers, Formulas, Flashcards, PYQs, and Q-Bank in one chapter workspace while legacy links continue routing smoothly.

**User journey:** 1. Student opens `/app/learn`. 2. Student picks subject and chapter once. 3. Student switches across all six resource tabs including merged Toppers and PYQ Biology/Botany views.

**Screens:** Unified Learn Hub (`/app/learn`), PYQ Marked NCERT

**Design (Figma):** none — no Figma link provided

**Business rules:**
- Learn Hub follows a single hierarchy: `SubjectContextBar` → Chapter Picker (`TaxonomyPopoverOrSheet`) → 6 Resource Tabs (`NCERT`, `Notes & Toppers`, `Formulas`, `Flashcards`, `PYQs`, `Q-Bank`).
- `Notes & Toppers` merges `/chapter-resources/*` (`apiService.chapterResources`) and `/curriculum/reactions/*` (`apiService.curriculum.getResourceReactions`) via `Promise.allSettled` so one endpoint failure never blocks available items.
- PYQ biology data maps cleanly under canonical `biology` with Botany and Zoology sub-filters instead of mislabeling `biology` as `botany`.
- Legacy study routes (`/app/curriculum-browser`, `/app/formula-cards`, `/app/pyq-marked-ncert`, `/app/toppers-essentials/*`, `/app/ncert-search`) remain functional or deep-link cleanly.

**Validation messages:**
- `No chapter resources available for this selection.`

**Acceptance criteria:**
- Given a student opens `/app/learn`, When choosing a subject and chapter, Then all six resource tabs load in place without losing chapter selection.
- Given `Notes & Toppers` loads when one backend source fails, When `Promise.allSettled` completes, Then the healthy source renders normally without crashing the page.
- Given a student views PYQs for Biology, When toggling `All Biology`, `Botany`, or `Zoology`, Then Botany and Zoology topics filter accurately and legacy routes still work.

**Reference files (file-disjoint batch ownership):**
- Target (`forge-your-future`):
  - `src/pages/LearnHub.tsx` (new — unified `/app/learn` 6-tab workspace synced with `StudyContext`, merging `chapterResources` + `curriculum.getResourceReactions` via `Promise.allSettled`)
  - `src/pages/PYQMarkedNCERT.tsx` (fix `biology` vs `botany` mapping bug at lines 48–66 so `biology` contains Botany + Zoology under `bioSub` filter)
  - `src/pages/ToppersEssentials.tsx` (sync with `StudyContext` and provide smooth deep-link/bridge into `/app/learn`)
  - `src/pages/FormulaCards.tsx` (sync with `StudyContext` and support `/app/learn` deep-link continuity)
  - `src/App.tsx` (add `/app/learn` and `/app/learn/:subject?/:chapterSlug?/:tab?` protected routes)

**Depends on:** Story-4  
**Sub-tasks:** [frontend.md](frontend.md) · [qa.md](qa.md)  
**Grooming:** not-groomed (last synced never)
