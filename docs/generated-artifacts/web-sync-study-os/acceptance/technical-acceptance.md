# Technical Acceptance Criteria: Web Mobile Parity & Study OS (`web-sync-study-os`)

**Spec ID:** `SPEC-20261129-001`  
**Verification Gate (Every Batch):** `npx tsc --noEmit` and `npm run build` must exit `0` with zero new errors.

---

## Story 1 — Hide Incomplete AI Features & Enforce Test Mode
- `BottomNav.tsx` omits `{ path: '/app/ai-assistant', label: 'AI' }`; only `Home`, `Tests`, `Social`, `Profile` render in Batch 1.
- `CurriculumBrowser.tsx` passes `mode: 'test'` to `startQuiz` / `apiService.curriculum.startRun` with no Practice Mode button or `"– Practice"` title suffix.
- `CurriculumQuizInstructions.tsx` defaults `mode` to `'test'` (`state.curriculumContext?.mode || 'test'`).
- `QuizStart.tsx` initializes `mode = 'test'`, removes the Practice Mode card/branching, and renders Test Mode configuration only.
- `StartPractice.tsx` removes `mathematics` from `SUBJECTS` and `POPULAR_TOPICS`, and reframes headings/CTA labels to Test/Revision Mode without Practice Mode toggles.

## Story 2 — Profile Account Deletion, Billing Hiding & Language Parity
- `src/lib/apiService.ts` exposes `auth.deleteAccount: () => api.delete('/auth/account')`.
- `src/pages/Profile.tsx` hides the `Go Pro` upgrade CTA and Razorpay modal trigger (`showUpgradeModal`), renders a destructive `Delete Account` button backed by `AlertDialog` (`src/components/ui/alert-dialog.tsx`), and on confirm calls `apiService.auth.deleteAccount()` followed by `logout()`.
- Failure from `deleteAccount()` displays an inline error / toast (`Failed to delete account`) without clearing the active session.
- `src/contexts/LanguageContext.tsx` initializes `'en'` when no stored value exists and resets in-memory `language` to `'en'` in `syncFromStorage` when `preferredLanguage` is removed on logout/account deletion.
- `src/contexts/AuthContext.tsx` `logout()` clears `token`, `preferredLanguage`, and `'study_os_context'` and dispatches `'preferred-language-changed'`.

## Story 3 — Question Normalization, Match Columns & Test Report Parity
- `src/lib/questionNormalization.ts` exports/uses `trimTrailingEmptyOptions` in `getOptionsArray` and preserves explicit `correctOption` resolution (`getCorrectOptionIndex`).
- `QuestionRenderer.tsx`, `NTATestPlayer.tsx`, `QuizPlayer.tsx`, `QuizSession.tsx`, `QuizResults.tsx`, and `TestReport.tsx` never render blank C/D rows when trailing options are empty.
- `MatchColumnRenderer.tsx` and `NTATestPlayer.tsx` (`MatchRenderer`) render List-I and List-II side-by-side (`grid-cols-2` / side-by-side flex columns) at both `375px` and `1280px` viewports.
- `TestReport.tsx` omits `Percentile` badge, `AIR Prediction`, and `Diagnostic Focus Required`, uses `border border-border` on the hero `Card`, and routes Weak Topics `Fix` clicks to `/app/start-practice?subject=...&topic=...&mode=test`.

## Story 4 — Subject Normalizer, `StudyContext` & Standard Pickers
- `src/utils/subjectNormalizer.ts` resolves `'physics' | 'chemistry' | 'biology'`, `bioSub: 'all' | 'botany' | 'zoology'`, and rejects `'mathematics'` (`null`).
- `src/contexts/StudyContext.tsx` persists `{ version: 1, activeSubject, activeBioSub, activeClass, lastChapterBySubject }` in `localStorage['study_os_context']` with safe parse fallback.
- `src/components/study/SubjectContextBar.tsx` renders Physics Blue, Chemistry Amber, Biology Emerald pills, optional `All` pill, and expandable `All Biology | Botany | Zoology` sub-pills.
- `src/components/study/TaxonomyPopoverOrSheet.tsx` switches between `Popover`+`Command` (desktop) and `Sheet`+`Command` (mobile via `useIsMobile`) with live search filtering.
- `src/App.tsx` wraps `<RevisionProvider>` / `<Routes>` inside `<StudyProvider>` inside `<AuthProvider>`.

## Story 5 — Unified Learn Hub (`/app/learn`) & Legacy Continuity
- `src/pages/LearnHub.tsx` is mounted at `/app/learn` and `/app/learn/:subject?/:chapterSlug?/:tab?` in `src/App.tsx` (`'learn'` included in `legacyAppRoots`).
- `LearnHub.tsx` renders `<SubjectContextBar />` -> `<TaxonomyPopoverOrSheet />` -> 6 tabs (`ncert`, `notes`, `formulas`, `flashcards`, `pyqs`, `qbank`).
- `Notes & Toppers` tab executes `Promise.allSettled([apiService.chapterResources.getChapterDetail(...), apiService.curriculum.getResourceReactions(...)])` and renders partial results cleanly on single-source failure.
- `PYQMarkedNCERT.tsx` maps `data.biology?.botany` and `data.biology?.zoology` under canonical `biology` with `all | botany | zoology` filtering instead of labeling `biology` as `'Botany'` + separate `'zoology'` tab.
- `ToppersEssentials.tsx` and `FormulaCards.tsx` sync with `StudyContext` and link cleanly into `/app/learn`.

## Story 6 — Decluttered Dashboard, Typed StudyPlan Deep-Links & Learn Tab
- `Dashboard.tsx` removes `Today's Progress`, redundant `Streak/Score/Rank` clutter row, `AI Quiz`, and `Mock Analyze` tiles.
- `Dashboard.tsx` renders Mastery Hero, Today's Study Plan 1-Tap Resume Card, `DailyChallengeCard`, 4 Core Quick Actions (`/app/tests`, `/app/revision`, `/app/analytics`, `/app/doubts`), and an Explore All Chapters (`Learn`) banner linking to `/app/learn`.
- `StudyPlanner.tsx` task CTAs pass `{ subject, chapterId, mode: 'test' }` into `/app/learn` or `/app/tests` (zero broken `/quiz-session` or `/curriculum-browser` relative paths).
- `BottomNav.tsx` adds `Learn` (`/app/learn`) with active match on `/app/learn*`.

## Story 7 — Secondary Study Pages Sync & Searchable Pickers
- `NCERTSearch.tsx` and `TestSeries.tsx` contain zero native `<select>` elements for subject/class/coaching/chapter filtering; replaced by `<SubjectContextBar />` / `<TaxonomyPopoverOrSheet />`.
- `TestSeries.tsx` fixes line 522 `/tests/${...}` relative path to `/app/tests/${...}`.
- `Analytics.tsx`, `DoubtForum.tsx`, `Revision.tsx`, and `QuizStart.tsx` read & write `StudyContext`.
- `CreateLearningPath.tsx` derives `SUBJECTS` strictly from `CANONICAL_SUBJECTS` (`physics`, `chemistry`, `biology`) with `mathematics` removed.
