# Development Execution Summary: Web Mobile Parity & Study OS (`web-sync-study-os`)

**Spec ID:** `SPEC-20261129-001`  
**Target Repo:** `/home/bharatkumarkhati/projects/forge-your-future`  
**Status:** `development-package-ready` (0 Code STOPs — ready for parallel Coding Agents)

---

## Parallel Execution Batches (100% File-Disjoint Within Every Batch)

### Batch 1 — Run 4 Coding Agents in Parallel
No two agents in Batch 1 share a single file!

| Agent | Story | Locked Files (Exclusive Ownership in Batch 1) |
|---|---|---|
| **Agent 1** | **Story-1** (`planning/stories/story-1/frontend.md`) | `src/components/BottomNav.tsx`, `src/pages/CurriculumBrowser.tsx`, `src/pages/CurriculumQuizInstructions.tsx`, `src/pages/QuizStart.tsx`, `src/pages/StartPractice.tsx` |
| **Agent 2** | **Story-2** (`planning/stories/story-2/frontend.md`) | `src/lib/apiService.ts`, `src/pages/Profile.tsx`, `src/contexts/LanguageContext.tsx`, `src/contexts/AuthContext.tsx` |
| **Agent 3** | **Story-3** (`planning/stories/story-3/frontend.md`) | `src/lib/questionNormalization.ts`, `src/components/questions/MatchColumnRenderer.tsx`, `src/components/QuestionRenderer.tsx`, `src/components/NTATestPlayer.tsx`, `src/components/QuizPlayer.tsx`, `src/pages/QuizSession.tsx`, `src/pages/QuizResults.tsx`, `src/pages/TestReport.tsx` |
| **Agent 4** | **Story-4** (`planning/stories/story-4/frontend.md`) | `src/utils/subjectNormalizer.ts` *(new)*, `src/contexts/StudyContext.tsx` *(new)*, `src/components/study/SubjectContextBar.tsx` *(new)*, `src/components/study/TaxonomyPopoverOrSheet.tsx` *(new)*, `src/App.tsx` |

**Batch 1 Gate (must pass before launching Batch 2):**
```bash
cd /home/bharatkumarkhati/projects/forge-your-future
npx tsc --noEmit && npm run build
```

---

### Batch 2 — Run 2 Coding Agents in Parallel (After Batch 1 Gate Passes)
Both agents depend on Batch 1 (`Story-4` / `Story-1`) and are **100% file-disjoint** from each other!

| Agent | Story | Depends On | Locked Files (Exclusive Ownership in Batch 2) |
|---|---|---|---|
| **Agent 5** | **Story-5** (`planning/stories/story-5/frontend.md`) | Story-4 | `src/pages/LearnHub.tsx` *(new)*, `src/pages/PYQMarkedNCERT.tsx`, `src/pages/ToppersEssentials.tsx`, `src/pages/FormulaCards.tsx`, `src/App.tsx` |
| **Agent 6** | **Story-7** (`planning/stories/story-7/frontend.md`) | Story-1, Story-4 | `src/pages/NCERTSearch.tsx`, `src/pages/TestSeries.tsx`, `src/pages/Analytics.tsx`, `src/pages/DoubtForum.tsx`, `src/pages/Revision.tsx`, `src/pages/QuizStart.tsx`, `src/pages/CreateLearningPath.tsx` |

**Batch 2 Gate (must pass before launching Batch 3):**
```bash
cd /home/bharatkumarkhati/projects/forge-your-future
npx tsc --noEmit && npm run build
```

---

### Batch 3 — Run 1 Coding Agent (After Batch 2 Gate Passes)
Runs last so `Dashboard.tsx`, `StudyPlanner.tsx`, and `BottomNav.tsx` safely link into `/app/learn` (built in Batch 2) after `Story-1` has already completed in Batch 1.

| Agent | Story | Depends On | Locked Files (Exclusive Ownership in Batch 3) |
|---|---|---|---|
| **Agent 7** | **Story-6** (`planning/stories/story-6/frontend.md`) | Story-1, Story-4, Story-5 | `src/pages/Dashboard.tsx`, `src/pages/StudyPlanner.tsx`, `src/components/BottomNav.tsx` |

**Final Release Verification Gate:**
```bash
cd /home/bharatkumarkhati/projects/forge-your-future
npx tsc --noEmit
npm run build
npm test
```

---

## Cross-Batch Shared Files (Sequential Only — Never Edited in Parallel)
- `src/App.tsx`: Batch 1 (**Story-4** wraps `<StudyProvider>`) -> Batch 2 (**Story-5** mounts `/app/learn` routes).
- `src/pages/QuizStart.tsx`: Batch 1 (**Story-1** locks Test Mode) -> Batch 2 (**Story-7** adds `SubjectContextBar` + `TaxonomyPopoverOrSheet`).
- `src/components/BottomNav.tsx`: Batch 1 (**Story-1** hides `AI` tab) -> Batch 3 (**Story-6** adds `Learn` `/app/learn` tab).
