# QA Spec — Story 1: Hide Incomplete AI Features and Enforce Test Mode

## Acceptance Checks
- **AC-WS001-01:** Inspect `src/components/BottomNav.tsx` rendered DOM on `/app/dashboard`: `AI` tab (`/app/ai-assistant`) is absent; `Home`, `Tests`, `Social`, `Profile` navigate cleanly.
- **AC-WS001-02:** Visit `/app/curriculum-browser`, `/app/curriculum-quiz-instructions`, `/app/quiz-start`, and `/app/start-practice`: verify no `Practice Mode` toggle appears and launched payload/state uses `mode: 'test'`.
- **AC-WS001-03:** On `/app/start-practice`, confirm only Physics, Chemistry, and Biology render (no `Mathematics`); confirm submitting empty subject/topic shows `Please select subject and topic`.

## Regression Checks
- Verify `npx tsc --noEmit` and `npm run build` exit `0`.
- Verify Curriculum Quiz resume/retake buttons in `CurriculumBrowser.tsx` still navigate to `/app/curriculum-quiz-instructions` and `/app/test/custom-session`.
