# Frontend Spec — Story 5: Build Unified Learn Hub Merging Toppers and Chapter Resources

**Execution Batch:** Batch 2 (Parallel Agent 5 — file-disjoint; runs AFTER Batch 1 Story-4 merges)  
**Architecture Contract:** See `architecture/architecture.md` Section 5.

---

## Locked Target Files & Exact Edits

1. **`src/pages/LearnHub.tsx` (New)**
   - Mounted at `/app/learn` and `/app/learn/:subject?/:chapterSlug?/:tab?`.
   - Reads initial `{ subject, chapterSlug, chapterId, tab }` from route params + `?subject=...&chapterId=...&tab=...` query params, falling back to `useStudy()` (`activeSubject`, `activeBioSub`, `lastChapterBySubject`).
   - Top hierarchy: `<SubjectContextBar />` -> `<TaxonomyPopoverOrSheet />` (chapters merged from `apiService.curriculum.getChapters(subject)` and `apiService.chapterResources.getChapters(subject)` matched via `normalizeChapterKey`, filtered by `bioSub` when `subject === 'biology'`).
   - 6 Resource Tabs (`src/components/ui/tabs.tsx`):
     1. `ncert` (**NCERT**): `apiService.ncertSearch.getTopics({ subject, chapterId, lang })` + link to `/app/ncert-reader`.
     2. `notes` (**Notes & Toppers**): Dual Toppers merge via `Promise.allSettled([apiService.chapterResources.getChapterDetail(subject, resolvedSlug), apiService.curriculum.getResourceReactions(chapterId)])`. Renders available `ResourceTypeGrid` + `ResourceViewerModal` + curriculum reaction chips even if one call fails; empty state `"No chapter resources available for this selection."`.
     3. `formulas` (**Formulas**): `apiService.formulas.getTopics(chapterTitle)` + card viewer launch (`/app/formula-cards/viewer`).
     4. `flashcards` (**Flashcards**): `apiService.flashcards.getChapterDeck(chapterTitle)` + viewer launch (`/app/formula-cards/flashcard-viewer`).
     5. `pyqs` (**PYQs**): `apiService.pyqMarkedNCERT.getAllPYQData()` combining `data.biology?.botany` and `data.biology?.zoology` under canonical `biology`, filtered by `activeBioSub` (`all | botany | zoology`) and matched to selected chapter.
     6. `qbank` (**Q-Bank**): `apiService.curriculum.getTopics(subject, chapterId)` launching strictly in `mode: 'test'` via `/app/curriculum-quiz-instructions` / `/app/test/custom-session`.

2. **`src/pages/PYQMarkedNCERT.tsx`**
   - Fix `biology` vs `botany` mapping bug (L20–66): store `biology: { name: 'Biology', topics: [...botanyTopicsTagged, ...zoologyTopicsTagged] }` instead of labeling `biology` as `'Botany'` with a separate `'zoology'` tab.
   - Replace `subjectOrder = ['physics', 'chemistry', 'biology', 'zoology']` (L66) with `CANONICAL_SUBJECTS` + `<SubjectContextBar />` synced with `useStudy()`, filtering Biology topics via `activeBioSub` (`all | botany | zoology`).

3. **`src/pages/ToppersEssentials.tsx`**
   - Sync subject selection with `useStudy()` (`setActiveSubject`) when browsing `/app/toppers-essentials/:subject?/...`, and add a quick `"Open in Learn Hub"` link routing to `/app/learn/${selectedSubject}/${selectedChapterSlug}/notes` while keeping all legacy `/app/toppers-essentials/*` URLs working.

4. **`src/pages/FormulaCards.tsx`**
   - Sync `selectedSubject` with `useStudy()` (`activeSubject`) via `normalizeSubject`, and expose a quick `"Open in Learn Hub"` link (`/app/learn/${subject}?tab=${activeTab}`) while preserving `/app/formula-cards` functionality.

5. **`src/App.tsx`**
   - Add lazy `const LearnHub = lazy(() => import("./pages/LearnHub"));`.
   - Add `"learn"` to `legacyAppRoots` (L83–113).
   - Mount `<Route path="/app/learn" element={<ProtectedRoute><LearnHub /></ProtectedRoute>} />` and `<Route path="/app/learn/:subject?/:chapterSlug?/:tab?" element={<ProtectedRoute><LearnHub /></ProtectedRoute>} />`.

---

## Verification Commands
```bash
cd /home/bharatkumarkhati/projects/forge-your-future
npx tsc --noEmit
npm run build
```
