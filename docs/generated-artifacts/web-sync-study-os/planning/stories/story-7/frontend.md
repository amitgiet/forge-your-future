# Frontend Spec — Story 7: Sync Secondary Study Pages with Context and Searchable Pickers

**Execution Batch:** Batch 2 (Parallel Agent 6 — file-disjoint; runs AFTER Batch 1 Story-1 & Story-4 merge)  
**Architecture Contract:** See `architecture/architecture.md` Sections 2, 3, and 4.

---

## Locked Target Files & Exact Edits

1. **`src/pages/NCERTSearch.tsx`**
   - Remove both native `<select>` elements (Class `<select>` at L277–285 and Subject `<select>` at L286–295).
   - Render `<SubjectContextBar showAll />` synced with `useStudy()` (`activeSubject`, `activeClass`) and replace the Class selector with `<TaxonomyPopoverOrSheet />` (options: `All Classes`, `Class 11`, `Class 12`), updating `StudyContext` (`setActiveSubject`, `setActiveClass`) when changed.
   - Normalize loaded subjects via `subjectNormalizer` so `mathematics` never appears.

2. **`src/pages/TestSeries.tsx`**
   - Replace both native `<select>` controls inside Collapsible Filters (`selectedClass` at L584–592 and `selectedCoaching` at L593–603) with `<TaxonomyPopoverOrSheet />` pickers.
   - Sync subject selection (`handleSubjectToggle` at L253–260) with `useStudy()` (`activeSubject` / `setActiveSubject` via `normalizeSubject`) so switching subjects updates shared `StudyContext`.
   - Fix broken relative link at L522 (`/tests/${encodeURIComponent(series)}`) to `/app/tests/${encodeURIComponent(series)}`.

3. **`src/pages/Analytics.tsx`**
   - Replace hardcoded `useState<string>('')` for `heatSubject` (L57) and custom subject filter pills (around L282) with `<SubjectContextBar showAll showBioSub={false} />` initialized from `useStudy()` (`activeSubject` or `'all'`) and syncing back via `setActiveSubject` when a canonical subject is chosen.

4. **`src/pages/DoubtForum.tsx`**
   - Initialize the forum filter (`subject` at L181) and ask-doubt modal subject default (L40) from `useStudy().activeSubject` via `normalizeCanonicalSubject`.
   - Render `<SubjectContextBar showAll showBioSub={false} />` for the forum filter bar (L253) and update `StudyContext` when a canonical subject is selected.

5. **`src/pages/Revision.tsx`**
   - Consume `useStudy()` (`activeSubject`, `setActiveSubject`) and render `<SubjectContextBar showAll showBioSub={false} />` in the hub header/filter view so due NeuronZ lines/topics can filter by active subject in sync with `StudyContext`.

6. **`src/pages/QuizStart.tsx`**
   - *(Runs in Batch 2 AFTER Batch 1 Story-1 finishes locking `mode = 'test'`.)*
   - Add `<SubjectContextBar />` + `<TaxonomyPopoverOrSheet />` synced with `useStudy()` (`activeSubject`, `lastChapterBySubject`) when `location.state` omits a fixed subject/topic, so students launching `/app/quiz-start` directly can pick normalized NEET subject + chapter cleanly.

7. **`src/pages/CreateLearningPath.tsx`**
   - Replace `const SUBJECTS = ['physics', 'chemistry', 'biology', 'mathematics'];` (L8) with `CANONICAL_SUBJECTS` imported from `@/utils/subjectNormalizer` and default new goals to `useStudy().activeSubject`.

---

## Verification Commands
```bash
cd /home/bharatkumarkhati/projects/forge-your-future
npx tsc --noEmit
npm run build
```
