# Frontend Spec — Story 6: Declutter Home Dashboard and Wire Typed Study Deep-Links

**Execution Batch:** Batch 3 (Sequential Agent 7 — runs AFTER Batch 1 & Batch 2 merge cleanly)  
**Parity References (`client-app-v2`):**
- `/home/bharatkumarkhati/projects/client-app-v2/app/(auth)/(tabs)/index.tsx` (clean Overall Progress / Mastery Hero & core quick actions)
- `/home/bharatkumarkhati/projects/client-app-v2/app/(auth)/study-plan.tsx`

---

## Locked Target Files & Exact Edits

1. **`src/pages/Dashboard.tsx`**
   - **Remove clutter:**
     - Remove redundant `Stats Row` (`Streak` / `Score` / `Rank` 3-card row at L210–226).
     - Remove `Today's Progress` card (`Study Stats Overview` at L228–285) and its unused `apiService.auth.getTodayProgress` / `TodayProgressStats` state if no longer rendered.
     - Remove `AI Quiz` (`/quiz-generator`), `Mock Analyze` (`/mock-analyzer`), `Learn AI Path` (`/my-learning-paths`), `Formulas`, and `NCERT` from `quickActions` (L136–152), keeping strictly **4 Core Quick Actions** with valid `/app/...` paths:
       1. `Tests` -> `/app/tests`
       2. `Revision` -> `/app/revision` (showing `${dueCount} due`)
       3. `Analytics` -> `/app/analytics`
       4. `Doubts` -> `/app/doubts`
   - **Implement focused Study OS Dashboard hierarchy:**
     1. **Mastery Hero Card:** Overall NeuronZ mastery % + due review count + active `StudyContext` subject pill (`useStudy()`), matching `client-app-v2/app/(auth)/(tabs)/index.tsx` visual hierarchy.
     2. **Today's Study Plan 1-Tap Resume Card:** Fetch `apiService.studyPlan.getStudyPlan()`, locate today's first incomplete `StudyTask` (`!task.isCompleted`), and render a 1-tap Resume CTA passing typed `{ subject: normalizeCanonicalSubject(task.subject), chapterId: task.chapterId, mode: 'test' }` into `/app/learn` (or `/app/tests` when `task.taskType === 'MOCK'`), plus fallback CTA to `/app/study-plan` if no plan exists.
     3. **Daily DPP:** `<DailyChallengeCard />`.
     4. **4 Core Quick Actions Grid (`grid-cols-2` or `grid-cols-4`):** `Tests`, `Revision`, `Analytics`, `Doubts`.
     5. **Explore All Chapters (`Learn`) Banner:** Full-width banner CTA linking directly to `/app/learn` (replacing the fragmented `Question Bank` / `PYQ Marked Notes` / `Toppers' Essentials` 3-card stack at L324–391).

2. **`src/pages/StudyPlanner.tsx`**
   - Replace broken relative navigation at L451 (`task.taskType === 'MOCK' ? '/quiz-session' : '/curriculum-browser'`) with typed deep-link helper:
     - Define `StudyDeepLinkState = { subject: CanonicalSubject; chapterId: string; mode: 'test' }`.
     - Sync `StudyContext` (`setActiveSubject`) and navigate to `/app/tests` (when `task.taskType === 'MOCK'`) or `/app/learn/${canonicalSubject}/${encodeURIComponent(task.chapterId)}?mode=test` with `state: { subject: canonicalSubject, chapterId: task.chapterId, mode: 'test' }` (plus query params `?subject=...&chapterId=...&mode=test` for reload safety).

3. **`src/components/BottomNav.tsx`**
   - Add `Learn` tab (`BookOpen` icon, `path: '/app/learn'`, `label: 'Learn'`) between `Home` and `Tests` in `navItems` (yielding 5 launch-ready tabs: `Home`, `Learn`, `Tests`, `Social`, `Profile`).
   - Update active-state matching so `isActive` highlights `Learn` on `location.pathname.startsWith('/app/learn')` and `Tests` on `location.pathname.startsWith('/app/tests')`.

---

## Verification Commands
```bash
cd /home/bharatkumarkhati/projects/forge-your-future
npx tsc --noEmit
npm run build
```
