# QA Spec — Story 6: Declutter Home Dashboard and Wire Typed Study Deep-Links

## Acceptance Checks
- **AC-WS006-01:** Open `/app/dashboard`: confirm `Today's Progress`, redundant `Streak/Score/Rank` row, `AI Quiz`, `Mock Analyze`, and `AI Tutor` tiles are absent.
- **AC-WS006-02:** Confirm Dashboard renders in order: Mastery Hero, Today's Study Plan 1-Tap Resume Card, `DailyChallengeCard`, 4 Core Quick Actions (`Tests` `/app/tests`, `Revision` `/app/revision`, `Analytics` `/app/analytics`, `Doubts` `/app/doubts`), and Explore All Chapters (`Learn`) banner -> `/app/learn`. Confirm `BottomNav` shows `Home`, `Learn`, `Tests`, `Social`, `Profile` with zero `AI` tab.
- **AC-WS006-03:** Click a Study Plan task CTA in `StudyPlanner.tsx` and the 1-Tap Resume CTA in `Dashboard.tsx`: verify navigation hits `/app/learn/...` or `/app/tests` with `{ subject, chapterId, mode: 'test' }` pre-selected and zero 404 routes.

## Regression Checks
- Verify `npx tsc --noEmit` and `npm run build` exit `0`.
