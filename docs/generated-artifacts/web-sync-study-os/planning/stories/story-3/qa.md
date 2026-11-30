# QA Spec — Story 3: Fix True-False Blank Options, Match Columns, and Test Report

## Acceptance Checks
- **AC-WS003-01:** Test a 2-option True/False question (`{ A: 'True', B: 'False', C: '', D: '' }` and `['True', 'False', '', '']`) in `NTATestPlayer`, `QuizPlayer`, `QuizSession`, `QuizResults`, `QuestionRenderer`, and `TestReport` review: confirm only A & B render with zero blank C/D rows.
- **AC-WS003-02:** Render a Match-Column question (both matrix and interactive) at `375px` mobile and `1280px` desktop widths: confirm List-I and List-II sit side-by-side in 2 columns.
- **AC-WS003-03:** Open `/app/test/report/:attemptId`: confirm `Percentile` badge, `AIR Prediction`, and `Diagnostic Focus Required` are absent, hero & report cards have crisp `border border-border` borders, and clicking `Fix` on a Weak Topic navigates to `/app/start-practice?...&mode=test` without 404.

## Regression Checks
- Verify `npx tsc --noEmit` and `npm run build` exit `0`.
- Verify Assertion-Reason and Statement questions in `TestReport` still render all 4 standard options (`DEFAULT_AR_OPTIONS`, `DEFAULT_STMT_OPTIONS`).
