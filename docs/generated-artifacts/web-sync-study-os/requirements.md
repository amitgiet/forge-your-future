# Requirements Specification: Web Mobile Parity & Study OS Redesign (`web-sync-study-os`)

**Spec ID:** `SPEC-20261129-001`  
**Feature Slug:** `web-sync-study-os`  
**Repository:** `/home/bharatkumarkhati/projects/forge-your-future` (reference parity: `/home/bharatkumarkhati/projects/client-app-v2`)  
**Stakeholder Sign-Off:** Approved — local pipeline batch (`publish.local: complete`, `publish.jira: skipped`, `publish.confluence: skipped`)  
**Date:** 2026-11-29  

---

## 1. Executive Summary & Goal

Synchronize the NEETFORGE React web application (`forge-your-future`) with the launch-hardened mobile application (`client-app-v2`) and implement the unified Study OS navigation and learning workspace architecture. Students get clean Test-Mode-only flows, working Profile account deletion, accurate True/False and side-by-side Match-Column question rendering, a persistent Subject Context (`physics | chemistry | biology` with progressive `botany | zoology` filtering), searchable taxonomy pickers, a unified `/app/learn` chapter hub, and a decluttered Study OS home dashboard.

---

## 2. Functional Requirements

### REQ-WS-001: Hide Incomplete AI Navigation & Enforce Test Mode
- Remove the `AI` bottom navigation tab (`BottomNav.tsx`) and incomplete AI entry points (`AI Quiz`, `Mock Analyze`, `AI Tutor`) from user-facing navigation.
- Hide `Practice Mode` selection UI and enforce `test` mode across `CurriculumBrowser.tsx`, `CurriculumQuizInstructions.tsx`, `QuizStart.tsx`, and `StartPractice.tsx`.
- Remove legacy `mathematics` subject options from `StartPractice.tsx` (aligning strictly to NEET `physics`, `chemistry`, `biology`).

### REQ-WS-002: Profile Account Deletion, Billing Hiding & Language Parity
- Hide `Unlock Pro` / Razorpay upgrade banners and checkout modal entry points in `Profile.tsx` until billing launch approval.
- Add a **Delete Account** button with a confirmation `AlertDialog` in `Profile.tsx` calling `DELETE /api/v1/auth/account` (`apiService.auth.deleteAccount()` -> `api.delete('/auth/account')`), followed by clean logout and local session/context cleanup (matching `client-app-v2/app/(auth)/(tabs)/profile.tsx`).
- Ensure `LanguageContext.tsx` and `Profile.tsx` default cleanly to `'en'` when no valid stored or profile language preference exists.

### REQ-WS-003: Question Rendering & Test Report Parity Fixes
- Port `trimTrailingEmptyOptions` and explicit `correctOption` resolution from `client-app-v2/src/lib/questionNormalization.ts` into `forge-your-future/src/lib/questionNormalization.ts`.
- Skip empty/blank C & D options on 2-option (True/False) questions across `QuestionRenderer.tsx`, `NTATestPlayer.tsx`, `QuizPlayer.tsx`, `QuizSession.tsx`, `QuizResults.tsx`, and `TestReport.tsx` review cards.
- Render Match-Column questions in a side-by-side 2-column layout (List-I alongside List-II, responsive `grid-cols-2` even on narrow viewports) across `MatchColumnRenderer.tsx` and `NTATestPlayer.tsx`, matching `client-app-v2/src/components/questions/MatchColumnRenderer.tsx`.
- Remove `AIR Prediction`, `NEET Percentile` badge, and `Diagnostic Focus Required` card from `TestReport.tsx`; ensure all report cards render crisp `border border-border` borders; repair Weak Topics `Fix` deep-links to use valid `/app/...` paths with `mode=test`.

### REQ-WS-004: Canonical Subject Normalizer, Persistent StudyContext & 2-Component Pickers
- Create `src/utils/subjectNormalizer.ts` normalizing subjects to canonical `'physics' | 'chemistry' | 'biology'`, progressive `bioSub: 'all' | 'botany' | 'zoology'`, and normalized chapter keys (stripping `mathematics` legacy entries).
- Create `src/contexts/StudyContext.tsx` persisted in `localStorage` storing `{ activeSubject, activeBioSub, activeClass, lastChapterBySubject }` and wrap authenticated routes in `src/App.tsx`.
- Build standard 2-component pickers:
  - `src/components/study/SubjectContextBar.tsx`: Physics (Blue) / Chemistry (Amber) / Biology (Emerald) pills with expandable `All Biology | Botany | Zoology` sub-pills and optional `All`/`General` toggle.
  - `src/components/study/TaxonomyPopoverOrSheet.tsx`: Searchable Popover/Sheet picker replacing plain HTML `<select>` controls for class, chapter, and taxonomy filters.

### REQ-WS-005: Unified Learn Hub (`/app/learn`) & Legacy Route Continuity
- Create `src/pages/LearnHub.tsx` mounted at `/app/learn` (supporting `/app/learn/:subject?/:chapterSlug?/:tab?` and query params) providing a single `SubjectContextBar -> Chapter Picker -> 6 Resource Tabs (NCERT | Notes & Toppers | Formulas | Flashcards | PYQs | Q-Bank)` workspace.
- Merge `ToppersEssentials` (`/chapter-resources/*`) and `Toppers Corner` reactions (`/curriculum/reactions/*`) using `Promise.allSettled` so partial endpoint failure does not blank the tab.
- Fix the PYQ `biology` vs `botany` mapping bug in `PYQMarkedNCERT.tsx` and `LearnHub.tsx` so Biology displays both Botany and Zoology under canonical `biology` + `bioSub` filtering.
- Keep legacy routes (`/app/curriculum-browser`, `/app/formula-cards`, `/app/pyq-marked-ncert`, `/app/toppers-essentials/*`, `/app/ncert-search`) working cleanly or deep-linking smoothly into `/app/learn` without broken links.

### REQ-WS-006: Decluttered Study OS Dashboard & Typed StudyPlan Deep-Links
- Declutter `Dashboard.tsx` to align with mobile parity + Study OS: remove redundant `Today's Progress`, extra `Streak/Score/Rank` clutter cards, `Scorecard AI Scan` / `Mock Analyze`, `AI Quiz Generator`, and `AI Tutor` tiles.
- Focus `Dashboard.tsx` on:
  1. Mastery Hero card
  2. Today's Study Plan 1-Tap Resume Card
  3. Daily DPP (`DailyChallengeCard`)
  4. 4 Core Quick Actions (`Tests`, `Revision`, `Analytics`, `Doubts`) with valid `/app/...` paths
  5. Explore All Chapters (`Learn`) banner linking to `/app/learn`
- Update `StudyPlanner.tsx` action buttons to pass full `{ subject, chapterId, mode: 'test' }` deep-link params to `/app/learn` or `/app/tests` instead of broken relative paths (`/quiz-session`, `/curriculum-browser`).

### REQ-WS-007: Secondary Study Tools Sync & Searchable Picker Adoption
- Adopt `<SubjectContextBar />` and `<TaxonomyPopoverOrSheet />` on `NCERTSearch.tsx`, `TestSeries.tsx`, `QuizStart.tsx`, and `Revision.tsx` (replacing plain `<select>` dropdowns on `NCERTSearch` and `TestSeries`).
- Synchronize `TestSeries.tsx`, `Analytics.tsx`, `DoubtForum.tsx`, `Revision.tsx`, `QuizStart.tsx`, and `CreateLearningPath.tsx` with `StudyContext` (`activeSubject`, `activeBioSub`, `activeClass`, `lastChapterBySubject`) and canonical `subjectNormalizer`.

---

## 3. Non-Functional Requirements

- **NFR-01 (Build & Type Safety):** `npm run build` and TypeScript type checking pass cleanly with zero new compilation errors.
- **NFR-02 (Backwards Route Safety):** Existing bookmarked or deep-linked `/app/*` study routes continue to resolve without 404 or runtime crashes.
- **NFR-03 (Resilience):** Merged API fetches in `LearnHub.tsx` use `Promise.allSettled` with graceful empty/error states per resource tab.
- **NFR-04 (Persistence & Isolation):** `StudyContext` persists safely to `localStorage` with schema validation and resets cleanly on logout/account deletion.
- **NFR-05 (Responsive Viewport Support):** Side-by-side Match-Column rendering and `<TaxonomyPopoverOrSheet />` work smoothly across both mobile web (`375px`) and desktop (`1280px+`) viewports.

---

## 4. Explicit Out of Scope

- Backend API changes in `core-api-v2` (all endpoints such as `DELETE /api/v1/auth/account`, `/chapter-resources/*`, `/curriculum/reactions/*`, `/pyq-marked-ncert`, `/study-plan`, `/analytics/*` already exist).
- External credentials or third-party service provisioning (Firebase `google-services.json`, Android release keystore, Razorpay live keys).
- Re-enabling Razorpay Pro checkout or AI Tutor / AI Quiz Generator / Scorecard AI Scan features.
- Marketing site pages under `src/marketing/`.
