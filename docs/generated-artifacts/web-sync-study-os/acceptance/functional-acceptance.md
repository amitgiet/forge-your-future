# Functional Acceptance Criteria: Web Mobile Parity & Study OS (`web-sync-study-os`)

**Spec ID:** `SPEC-20261129-001`  
**Feature Slug:** `web-sync-study-os`  

---

## Story 1 — Hide Incomplete AI Features and Enforce Test Mode

- **AC-WS001-01:** Given an authenticated student views the bottom navigation bar (`BottomNav.tsx`), When the navigation items render, Then the `AI` tab (`/app/ai-assistant`) is hidden and only supported tabs (`Home`, `Tests`, `Social`, `Profile`) remain accessible.
- **AC-WS001-02:** Given a student opens `CurriculumBrowser.tsx`, `CurriculumQuizInstructions.tsx`, `QuizStart.tsx`, or `StartPractice.tsx`, When mode options are evaluated, Then `Practice Mode` selection UI is hidden and sessions launch strictly in `test` mode.
- **AC-WS001-03:** Given a student opens `StartPractice.tsx`, When the subject picker renders, Then only NEET subjects (`physics`, `chemistry`, `biology`) are displayed and `mathematics` is completely removed.

## Story 2 — Add Profile Account Deletion and Hide Pro Upgrade

- **AC-WS002-01:** Given a free-tier student opens `Profile.tsx`, When the profile cards render, Then `Unlock Pro` / Razorpay upgrade banners and checkout modal triggers are hidden.
- **AC-WS002-02:** Given a student clicks `Delete Account` in `Profile.tsx`, When they confirm in the `AlertDialog`, Then `DELETE /api/v1/auth/account` (`apiService.auth.deleteAccount()`) is called, the user is logged out cleanly, local storage auth/study state is cleared, and they are redirected to login.
- **AC-WS002-03:** Given a new user opens the web app without a stored language preference, When `LanguageContext` initializes or `Profile.tsx` loads profile data without `preferredLanguage`, Then the active language defaults to `'en'`.

## Story 3 — Fix True-False Blank Options, Match Columns, and Test Report

- **AC-WS003-01:** Given a True/False or 2-option MCQ has empty strings in options C and D, When rendered in `QuestionRenderer.tsx`, `NTATestPlayer.tsx`, `QuizPlayer.tsx`, `QuizSession.tsx`, `QuizResults.tsx`, or `TestReport.tsx`, Then `trimTrailingEmptyOptions` strips trailing empty options and only non-empty options A and B appear.
- **AC-WS003-02:** Given a Match-Column question renders in `NTATestPlayer.tsx` or `MatchColumnRenderer.tsx`, When viewed on both mobile (`375px`) and desktop (`1280px`) viewports, Then List-I and List-II appear side-by-side in a 2-column layout (never stacked vertically).
- **AC-WS003-03:** Given a student opens `TestReport.tsx` for a completed attempt, When the report renders, Then `AIR Prediction`, `NEET Percentile` badge, and `Diagnostic Focus Required` card are absent, every card displays crisp borders, and clicking `Fix` on a weak topic navigates to a valid `/app/...` route with `mode=test`.

## Story 4 — Create Subject Normalizer, Study Context, and Standard Pickers

- **AC-WS004-01:** Given raw subject strings (`"Botany"`, `"Zoology"`, `"BIO"`, `"Physics"`, `"mathematics"`), When passed to `subjectNormalizer.ts`, Then canonical subject resolves to `'physics' | 'chemistry' | 'biology'` with progressive `bioSub: 'all' | 'botany' | 'zoology'` and invalid/legacy `mathematics` is excluded.
- **AC-WS004-02:** Given a student switches `activeSubject`, `activeBioSub`, `activeClass`, or selects a chapter via `StudyContext.tsx`, When they reload the page or navigate to another route, Then `localStorage` restores `{ activeSubject, activeBioSub, activeClass, lastChapterBySubject }` accurately.
- **AC-WS004-03:** Given `<SubjectContextBar />` and `<TaxonomyPopoverOrSheet />` render, When a student taps Biology, Then expandable `All Biology | Botany | Zoology` pills appear, and typing in `<TaxonomyPopoverOrSheet />` filters chapters/classes instantaneously.

## Story 5 — Build Unified Learn Hub Merging Toppers and Chapter Resources

- **AC-WS005-01:** Given a student navigates to `/app/learn`, When they choose a subject via `<SubjectContextBar />` and select a chapter via `<TaxonomyPopoverOrSheet />`, Then all 6 resource tabs (`NCERT | Notes & Toppers | Formulas | Flashcards | PYQs | Q-Bank`) are reachable within one unified workspace.
- **AC-WS005-02:** Given the `Notes & Toppers` tab loads for a chapter, When `/chapter-resources/*` and `/curriculum/reactions/*` are queried via `Promise.allSettled`, Then available content renders even if one endpoint rejects or returns empty.
- **AC-WS005-03:** Given a student views PYQs for Biology in `PYQMarkedNCERT.tsx` or `LearnHub.tsx`, When `biology` is selected, Then Botany and Zoology topics map under canonical `biology` with working `all | botany | zoology` filtering, and legacy routes (`/app/curriculum-browser`, `/app/formula-cards`, `/app/pyq-marked-ncert`, `/app/toppers-essentials/*`, `/app/ncert-search`) continue resolving cleanly.

## Story 6 — Declutter Home Dashboard and Wire Typed Study Deep-Links

- **AC-WS006-01:** Given a student loads `/app/dashboard`, When the Dashboard renders, Then `Today's Progress`, extra `Streak/Score/Rank` clutter cards, `Scorecard AI Scan` / `Mock Analyze`, `AI Quiz Generator`, and `AI Tutor` tiles are absent.
- **AC-WS006-02:** Given `/app/dashboard` renders, When inspecting the layout hierarchy, Then it shows Mastery Hero, Today's Study Plan 1-Tap Resume Card, Daily DPP (`DailyChallengeCard`), 4 Core Quick Actions with valid `/app/...` routes, and an Explore All Chapters (`Learn`) banner linking to `/app/learn`.
- **AC-WS006-03:** Given a student clicks a task CTA in `StudyPlanner.tsx` or the 1-Tap Resume card on `Dashboard.tsx`, When navigation occurs, Then full typed deep-link params (`{ subject, chapterId, mode: 'test' }`) open the target `/app/learn` or `/app/tests` view pre-selected.

## Story 7 — Sync Secondary Study Pages with Context and Searchable Pickers

- **AC-WS007-01:** Given a student opens `NCERTSearch.tsx`, `TestSeries.tsx`, or `QuizStart.tsx`, When filtering by class, coaching, or chapter, Then searchable `<TaxonomyPopoverOrSheet />` and `<SubjectContextBar />` replace plain HTML `<select>` controls.
- **AC-WS007-02:** Given a student switches subject in `StudyContext` and navigates across `TestSeries.tsx`, `Analytics.tsx`, `DoubtForum.tsx`, `Revision.tsx`, `NCERTSearch.tsx`, `QuizStart.tsx`, and `CreateLearningPath.tsx`, When each page mounts, Then it initializes from `StudyContext` and updates `StudyContext` on subject change without `mathematics` options.
