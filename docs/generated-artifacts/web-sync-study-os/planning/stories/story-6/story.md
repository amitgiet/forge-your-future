# Story 6: Declutter Home Dashboard and Wire Typed Study Deep-Links [Story-6 · unpublished]

**What:** Students land on a focused Study OS Dashboard featuring Mastery Hero, today's 1-tap Study Plan resume, Daily DPP, four actions, and Learn entry.

**User journey:** 1. Student opens Dashboard. 2. Student sees Mastery Hero, 1-Tap Study Plan Resume, Daily DPP, four core actions, and Learn banner. 3. Tapping resume or Study Plan tasks opens exact subject and chapter in Test Mode.

**Screens:** Home Dashboard, Study Planner

**Design (Figma):** none — no Figma link provided

**Business rules:**
- Dashboard removes `Today's Progress`, redundant `Streak/Score/Rank` clutter cards, `Scorecard AI Scan`, `AI Quiz Generator`, and `AI Tutor` tiles.
- Dashboard displays Mastery Hero, Today's Study Plan 1-Tap Resume Card, Daily DPP, four core quick actions (`Tests`, `Revision`, `Analytics`, `Doubts`), and an Explore All Chapters `Learn` banner.
- All Dashboard and Study Planner navigation targets use valid `/app/...` routes.
- StudyPlan and Dashboard 1-Tap Resume pass typed `{ subject, chapterId, mode: 'test' }` deep-link parameters.

**Validation messages:**
None — this story has no input that can fail validation.

**Acceptance criteria:**
- Given a student opens `/app/dashboard`, When the screen renders, Then `Today's Progress`, extra `Streak/Score/Rank` clutter, `Scorecard AI Scan`, `AI Quiz`, and `AI Tutor` tiles are hidden.
- Given `/app/dashboard` renders, When inspecting cards and actions, Then Mastery Hero, Today's Study Plan 1-Tap Resume Card, Daily DPP, 4 valid quick actions, and Explore All Chapters `Learn` banner appear.
- Given a student clicks a Study Plan task CTA or Dashboard 1-Tap Resume, When navigation triggers, Then target `/app/learn` or `/app/tests` opens with `{ subject, chapterId, mode }` pre-selected.

**Reference files (file-disjoint batch ownership):**
- Target (`forge-your-future`):
  - `src/pages/Dashboard.tsx` (declutter stats/AI/Scorecard tiles; implement Mastery Hero + Today's Study Plan 1-Tap Resume + `DailyChallengeCard` + 4 Core Quick Actions with valid `/app/...` paths + Explore All Chapters `/app/learn` Banner)
  - `src/pages/StudyPlanner.tsx` (replace broken `/quiz-session` and `/curriculum-browser` relative paths with typed `{ subject, chapterId, mode: 'test' }` deep-links into `/app/learn` or `/app/tests`)
- Mobile parity reference (`client-app-v2`):
  - `app/(auth)/(tabs)/index.tsx` (clean Overall Progress / Mastery Hero structure)
  - `app/(auth)/study-plan.tsx`

**Depends on:** Story-1, Story-4, Story-5  
**Sub-tasks:** [frontend.md](frontend.md) · [qa.md](qa.md)  
**Grooming:** not-groomed (last synced never)
