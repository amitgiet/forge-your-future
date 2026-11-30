# Frontend Spec — Story 1: Hide Incomplete AI Features and Enforce Test Mode

**Execution Batch:** Batch 1 (Parallel Agent 1 — file-disjoint)  
**Parity References (`client-app-v2`):**
- `/home/bharatkumarkhati/projects/client-app-v2/app/(auth)/curriculum/quiz-instructions.tsx` (`mode = 'test' as const` at L29, `params` at L59, Test Mode note at L153)
- `/home/bharatkumarkhati/projects/client-app-v2/app/(auth)/practice/start.tsx` (`mode: 'test'` at L59, Test copy at L106)

---

## Locked Target Files & Exact Edits

1. **`src/components/BottomNav.tsx`**
   - Remove unused `Sparkles` import and remove `{ icon: Sparkles, path: '/app/ai-assistant', label: 'AI' }` at L12 from `navItems` (L9–15).
   - Keep `Home` (`/app/dashboard`), `Tests` (`/app/tests`), `Social` (`/app/social`), `Profile` (`/app/profile`).
   - *(Note: `Learn` tab `/app/learn` is added later in Batch 3 Story-6 once `LearnHub` is mounted in Batch 2; verified 0 other app nav bars exist).*

2. **`src/pages/CurriculumBrowser.tsx`**
   - Enforce `mode: 'test'` in `startQuiz` (L797) and `apiService.curriculum.startRun` (L803–810), removing any `else` practice branch (L851–863) and `"– Practice"` title suffix (L855).
   - Keep only `test` active-run resume/start UI (L1069–1125) and ensure `curriculumContext.mode` (L829) is always `'test'`.

3. **`src/pages/CurriculumQuizInstructions.tsx`**
   - Update `mode` derivation at L29 from `state.curriculumContext?.mode || 'practice'` to `'test' as const` (matching `client-app-v2/.../quiz-instructions.tsx:29`).
   - Ensure `handleStart` (L36–42) forwards `curriculumContext: { ...state.curriculumContext, mode: 'test' }` if `curriculumContext` exists.

4. **`src/pages/QuizStart.tsx`**
   - Change `useState<'practice' | 'test'>('practice')` at L11 to `const mode = 'test' as const;`.
   - Remove the `Select Mode` 2-button Practice/Test grid (L60–98) and `mode === 'practice'` copy branches (L133, L141–150, L167) so only Test Mode configuration and `Start Test` CTA render.
   - *(Note: Story-7 in Batch 2 will add `<SubjectContextBar />` + `<TaxonomyPopoverOrSheet />` to this file after Batch 1 merges.)*

5. **`src/pages/StartPractice.tsx`**
   - Remove `{ id: 'mathematics', ... }` from `SUBJECTS` (L8–13) and `mathematics` key from `POPULAR_TOPICS` (L15–20).
   - Remove `"Practice"` wording in header/button copy (L123 `Start Topic Revision`, L262 `Starting Topic Revision...`) while preserving `Please select subject and topic` validation at L79 and `apiService.neuronz.trackBySubjectAndTopic` flow at L92.

---

## Verification Commands
```bash
cd /home/bharatkumarkhati/projects/forge-your-future
npx tsc --noEmit
npm run build
```
