# Frontend Spec — Story 4: Create Subject Normalizer, Study Context, and Standard Pickers

**Execution Batch:** Batch 1 (Parallel Agent 4 — file-disjoint)  
**Architecture Contract:** See `architecture/architecture.md` Sections 2, 3, and 4.

---

## Locked Target Files & Exact Edits

1. **`src/utils/subjectNormalizer.ts` (New)**
   - Export `CanonicalSubject = 'physics' | 'chemistry' | 'biology'`, `BioSubFilter = 'all' | 'botany' | 'zoology'`, `StudySubjectFilter = CanonicalSubject | 'all'`, `CANONICAL_SUBJECTS`, `SUBJECT_META` (Physics Blue, Chemistry Amber, Biology Emerald tokens).
   - Export `normalizeSubject(raw?: string | null)` mapping `botany` -> `{ subject: 'biology', bioSub: 'botany' }`, `zoology` -> `{ subject: 'biology', bioSub: 'zoology' }`, `physics`/`chemistry`/`biology` variants -> canonical + `'all'`, and `mathematics`/`maths`/unknown -> `{ subject: null, bioSub: 'all' }`.
   - Export `normalizeCanonicalSubject(raw, fallback = 'biology')`, `normalizeChapterKey(raw)`, and `inferBioSub(topicOrChapterTitle, explicitStream)`.

2. **`src/contexts/StudyContext.tsx` (New)**
   - Persist `{ version: 1, activeSubject, activeBioSub, activeClass, lastChapterBySubject }` in `localStorage` under `'study_os_context'`.
   - Export `StudyProvider` and `useStudy()` returning `{ activeSubject, activeBioSub, activeClass, lastChapterBySubject, setActiveSubject, setActiveBioSub, setActiveClass, setLastChapter, resetStudyContext }`.
   - Validate parsed JSON safely on mount (fallback to defaults `{ version: 1, activeSubject: 'biology', activeBioSub: 'all', activeClass: 'all', lastChapterBySubject: {} }`).

3. **`src/components/study/SubjectContextBar.tsx` (New)**
   - Reusable horizontal pill bar using Physics Blue, Chemistry Amber, and Biology Emerald tokens from `SUBJECT_META`.
   - Supports optional `showAll?: boolean` (`All` / `General` pill) and `showBioSub?: boolean` (default `true`; expands `All Biology | Botany | Zoology` sub-pills when `biology` is active).
   - Operates controlled via `{ value, onChange, bioSub, onBioSubChange }` or uncontrolled directly bound to `useStudy()`.

4. **`src/components/study/TaxonomyPopoverOrSheet.tsx` (New)**
   - Searchable taxonomy/chapter/class/coaching picker built on existing `src/components/ui/popover.tsx`, `src/components/ui/command.tsx`, `src/components/ui/sheet.tsx`, and `src/hooks/use-mobile.tsx` (`useIsMobile`).
   - Props: `{ items: Array<{ value: string; label: string; badge?: string; group?: string; keywords?: string[] }>; value: string; onSelect: (value: string) => void; placeholder?: string; searchPlaceholder?: string; emptyText?: string; title?: string; className?: string; disabled?: boolean }`.
   - Renders `Popover` + `Command` on desktop and bottom `Sheet` + `Command` on mobile (`useIsMobile() === true`).

5. **`src/App.tsx`**
   - Import `StudyProvider` from `@/contexts/StudyContext` and wrap `<RevisionProvider>` inside `<StudyProvider>` inside `<LanguageProvider>` (L135–138).
   - *(Note: Batch 2 Story-5 will add `/app/learn` routes to `src/App.tsx` after Batch 1 completes.)*

---

## Verification Commands
```bash
cd /home/bharatkumarkhati/projects/forge-your-future
npx tsc --noEmit
npm run build
```
