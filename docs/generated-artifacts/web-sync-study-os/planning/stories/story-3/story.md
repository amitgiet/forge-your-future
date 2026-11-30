# Story 3: Fix True-False Blank Options, Match Columns, and Test Report [Story-3 · unpublished]

**What:** Students view True/False questions without blank C and D options, interactive side-by-side Match Columns, and crisp Test Reports free of percentile predictions.

**User journey:** 1. Student takes a test with True/False and Match-Column questions. 2. Only valid A/B options and side-by-side columns appear. 3. Student opens Test Report with clean card borders and working Fix links.

**Screens:** NTA Test Player, Quiz Session Player, Quiz Results, Test Report

**Design (Figma):** none — no Figma link provided

**Business rules:**
- Trailing empty options are trimmed before rendering so 2-option True/False questions never show blank C or D rows.
- Match-Column questions render List-I and List-II side-by-side in two columns across mobile and desktop screen sizes.
- Test Report omits AIR Prediction, NEET Percentile badges, and Diagnostic Focus Required cards.
- Every Test Report card renders a clean visible border, and Weak Topic Fix buttons route to valid `/app` paths in Test Mode.

**Validation messages:**
None — this story has no input that can fail validation.

**Acceptance criteria:**
- Given a True/False question has empty C and D options, When rendered in any test player or Test Report review, Then only options A and B render.
- Given a Match-Column question displays on mobile or desktop viewports, When rendered, Then List-I and List-II align side-by-side in two columns.
- Given a student opens Test Report, When analytics and review cards render, Then AIR Prediction, Percentile, and Diagnostic Focus cards are absent, card borders are crisp, and Fix links route cleanly in Test Mode.

**Reference files (file-disjoint batch ownership):**
- Target (`forge-your-future`):
  - `src/lib/questionNormalization.ts` (port `trimTrailingEmptyOptions` and explicit `correctOption` / `getCorrectOptionIndex` logic)
  - `src/components/questions/MatchColumnRenderer.tsx` (align interactive + matrix match pairs side-by-side 2-column layout across viewports)
  - `src/components/QuestionRenderer.tsx` (trim/skip empty MCQ options so blank C/D never render)
  - `src/components/NTATestPlayer.tsx` (skip empty options in `MCQRenderer`; change `MatchRenderer` `grid gap-3 md:grid-cols-2` to side-by-side `grid-cols-2` List-I vs List-II)
  - `src/components/QuizPlayer.tsx` (trim/skip blank options cleanly)
  - `src/pages/QuizSession.tsx` (trim trailing empty options in `normalizeQuestion` and skip empty options in render)
  - `src/pages/QuizResults.tsx` (trim/skip blank options in review)
  - `src/pages/TestReport.tsx` (trim trailing empty options in `getOptionsList`; remove `Percentile` badge, `AIR Prediction`, and `Diagnostic Focus Required`; replace `border-0` on hero card with crisp `border border-border`; fix Weak Topics `Fix` link from `/start-practice` to valid `/app/...` Test Mode deep-link)
- Mobile parity reference (`client-app-v2`):
  - `src/lib/questionNormalization.ts` (`trimTrailingEmptyOptions`, `getCorrectOptionIndex`)
  - `src/components/questions/MatchColumnRenderer.tsx`
  - `app/(auth)/test/report/[attemptId].tsx`

**Depends on:** —  
**Sub-tasks:** [frontend.md](frontend.md) · [qa.md](qa.md)  
**Grooming:** not-groomed (last synced never)
