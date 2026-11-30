# Story 7: Sync Secondary Study Pages with Context and Searchable Pickers [Story-7 · unpublished]

**What:** Students use searchable pickers and synchronized Physics, Chemistry, and Biology context across NCERT Search, Tests, Revision, Analytics, Doubts, and Learning Paths.

**User journey:** 1. Student selects Physics in Tests or NCERT Search. 2. Student picks chapters via searchable picker instead of native select. 3. Analytics, Doubts, and Revision automatically reflect Physics.

**Screens:** NCERT Search, Test Series, Analytics, Doubt Forum, Revision, Quiz Start, Create Learning Path

**Design (Figma):** none — no Figma link provided

**Business rules:**
- Plain HTML `<select>` dropdowns on NCERT Search and Test Series are replaced by `SubjectContextBar` and searchable `TaxonomyPopoverOrSheet`.
- Tests, Analytics, Doubts, Revision, QuizStart, and NCERTSearch read and update shared `StudyContext`.
- CreateLearningPath and secondary pickers normalize subjects to `physics`, `chemistry`, and `biology` without `mathematics`.

**Validation messages:**
None — this story has no input that can fail validation.

**Acceptance criteria:**
- Given a student opens NCERT Search, Test Series, or Quiz Start, When filtering by subject, class, or chapter, Then `SubjectContextBar` and searchable `TaxonomyPopoverOrSheet` replace plain HTML `<select>` inputs.
- Given a student switches `activeSubject` in `StudyContext`, When opening Tests, Analytics, Doubts, or Revision, Then each page initializes and updates in sync with `StudyContext`.
- Given a student opens Create Learning Path, When selecting subjects, Then only canonical Physics, Chemistry, and Biology options appear.

**Reference files (file-disjoint batch ownership):**
- Target (`forge-your-future`):
  - `src/pages/NCERTSearch.tsx` (replace `<select>` class/subject controls with `SubjectContextBar` + `TaxonomyPopoverOrSheet`, sync with `StudyContext`)
  - `src/pages/TestSeries.tsx` (replace `<select>` class/coaching/chapter controls with `TaxonomyPopoverOrSheet`, sync subject selection with `StudyContext`)
  - `src/pages/Analytics.tsx` (sync `heatSubject` and filter bar with `StudyContext` + `SubjectContextBar`)
  - `src/pages/DoubtForum.tsx` (sync subject filter & ask-doubt subject default with `StudyContext` + `SubjectContextBar` with `All`/`General` option)
  - `src/pages/Revision.tsx` (sync subject filter / revision context with `StudyContext`)
  - `src/pages/QuizStart.tsx` (add `SubjectContextBar` + `TaxonomyPopoverOrSheet` chapter/topic picker synced with `StudyContext`)
  - `src/pages/CreateLearningPath.tsx` (replace `['physics', 'chemistry', 'biology', 'mathematics']` with canonical NEET subjects via `subjectNormalizer`)

**Depends on:** Story-1, Story-4  
**Sub-tasks:** [frontend.md](frontend.md) · [qa.md](qa.md)  
**Grooming:** not-groomed (last synced never)
