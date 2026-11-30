# Story 1: Hide Incomplete AI Features and Enforce Test Mode [Story-1 · unpublished]

**What:** Students see only ready navigation tabs and experience Test Mode consistently across curriculum quizzes, weak-area remediation, and topic practice flows.

**User journey:** 1. Student navigates via BottomNav without the incomplete AI tab. 2. Student launches topic or curriculum quizzes. 3. System hides Practice Mode toggles and starts directly in Test Mode.

**Screens:** Bottom Navigation Bar, Curriculum Browser, Curriculum Quiz Instructions, Quiz Start, Start Topic Revision

**Design (Figma):** none — no Figma link provided

**Business rules:**
- The AI bottom navigation tab is hidden until AI features are approved for production release.
- Practice Mode selectors are hidden across Curriculum Browser, Quiz Instructions, Quiz Start, and topic revision entry points.
- All curriculum and topic quizzes default and lock to Test Mode.
- Legacy mathematics subject options are excluded so only Physics, Chemistry, and Biology appear.

**Validation messages:**
- `Please select subject and topic`

**Acceptance criteria:**
- Given an authenticated student views the bottom navigation bar, When navigation items render, Then the AI tab is hidden and Home, Tests, Social, and Profile remain active.
- Given a student opens Curriculum Browser, Quiz Instructions, Quiz Start, or Start Topic Revision, When mode controls render, Then Practice Mode is hidden and sessions start in Test Mode.
- Given a student opens Start Topic Revision, When subjects display, Then only Physics, Chemistry, and Biology appear with mathematics removed.

**Reference files (file-disjoint batch ownership):**
- Target (`forge-your-future`):
  - `src/components/BottomNav.tsx` (remove `/app/ai-assistant` `AI` tab item)
  - `src/pages/CurriculumBrowser.tsx` (enforce `mode: 'test'`, hide any practice mode state/labels)
  - `src/pages/CurriculumQuizInstructions.tsx` (default `mode` to `'test'`, lock display to Test Mode)
  - `src/pages/QuizStart.tsx` (hide Practice Mode selector card, default & lock `mode = 'test'`)
  - `src/pages/StartPractice.tsx` (remove `mathematics` from `SUBJECTS` & `POPULAR_TOPICS`, reframe labels to Test/Revision Mode without Practice Mode wording)
- Mobile parity reference (`client-app-v2`):
  - `app/(auth)/curriculum/browser.tsx`
  - `app/(auth)/curriculum/quiz-instructions.tsx`

**Depends on:** —  
**Sub-tasks:** [frontend.md](frontend.md) · [qa.md](qa.md)  
**Grooming:** not-groomed (last synced never)
