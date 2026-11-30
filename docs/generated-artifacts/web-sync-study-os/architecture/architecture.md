# Technical Architecture: Web Mobile Parity & Unified Study OS (`web-sync-study-os`)

**Spec ID:** `SPEC-20261129-001`  
**Target Repository:** `/home/bharatkumarkhati/projects/forge-your-future`  
**Parity Reference:** `/home/bharatkumarkhati/projects/client-app-v2`  
**Backend Repository:** `/home/bharatkumarkhati/projects/core-api-v2` (read-only verification; zero backend edits required)

---

## 1. High-Level Study OS Architecture

```
BrowserRouter (src/App.tsx)
 └─ AuthProvider (src/contexts/AuthContext.tsx)
     └─ LanguageProvider (src/contexts/LanguageContext.tsx — default 'en')
         └─ StudyProvider (src/contexts/StudyContext.tsx — localStorage 'study_os_context')
             └─ RevisionProvider (src/contexts/RevisionContext.tsx)
                 └─ ProtectedRoute Routes (/app/*)
                     ├─ /app/dashboard            ──► Mastery Hero + 1-Tap Study Plan Resume + Daily DPP + 4 Actions + Learn Banner
                     ├─ /app/learn/:subject?/:chapterSlug?/:tab?
                     │                             ──► SubjectContextBar -> TaxonomyPopoverOrSheet -> 6 Resource Tabs
                     │                                 (NCERT | Notes & Toppers | Formulas | Flashcards | PYQs | Q-Bank)
                     ├─ /app/tests/*               ──► TestSeries + NTATestPlayer + TestReport (parity-hardened)
                     ├─ /app/revision, /app/ncert-search, /app/analytics, /app/doubts
                     │                             ──► Synchronized with StudyContext + SubjectContextBar + TaxonomyPopoverOrSheet
                     └─ /app/profile               ──► Delete Account (AlertDialog -> DELETE /api/v1/auth/account) + EN default, Pro hidden
```

### Navigation Audit (Verified via `codegraph`)
- `src/components/BottomNav.tsx` is the **only** active authenticated navigation bar across all 27+ `/app/*` pages.
- `src/components/ui/sidebar.tsx` has **0 callers** (`codegraph callers Sidebar` -> 0).
- `src/components/NavLink.tsx` has **0 callers** in `src/pages/`.
- `src/marketing/components/neetforge/NeetNavbar.jsx` belongs strictly to out-of-scope public marketing routes (`/`).
- Therefore, navigation parity requires updating `src/components/BottomNav.tsx`:
  - **Batch 1 (Story-1):** Remove `/app/ai-assistant` (`AI` tab) so only `Home`, `Tests`, `Social`, `Profile` render before `/app/learn` exists.
  - **Batch 3 (Story-6):** Add `Learn` (`/app/learn`, `BookOpen` icon, active on `location.pathname.startsWith('/app/learn')`) once `LearnHub` is shipped in Batch 2.

---

## 2. Canonical Subject Normalizer Contract (`src/utils/subjectNormalizer.ts`)

All Study OS contexts, pickers, hubs, and secondary pages normalize raw subject strings and chapter keys through one pure utility module:

```ts
export type CanonicalSubject = 'physics' | 'chemistry' | 'biology';
export type BioSubFilter = 'all' | 'botany' | 'zoology';
export type StudySubjectFilter = CanonicalSubject | 'all';

export interface NormalizedSubjectResult {
  subject: CanonicalSubject | null; // null for legacy 'mathematics' or unknown
  bioSub: BioSubFilter;             // 'botany' | 'zoology' when source specifies sub-discipline, else 'all'
}
```

### Rules & Mapping Table
| Raw Input | `subject` | `bioSub` | Notes |
|---|---|---|---|
| `'physics'`, `'Physics'`, `'PHY'` | `'physics'` | `'all'` | Blue token (`blue-500` / `sky-500`) |
| `'chemistry'`, `'Chem'` | `'chemistry'` | `'all'` | Amber token (`amber-500`) |
| `'biology'`, `'Bio'` | `'biology'` | `'all'` | Emerald token (`emerald-500`) |
| `'botany'` | `'biology'` | `'botany'` | Maps to canonical `'biology'` + sub-filter `'botany'` |
| `'zoology'` | `'biology'` | `'zoology'` | Maps to canonical `'biology'` + sub-filter `'zoology'` |
| `'mathematics'`, `'maths'`, `''`, unknown | `null` | `'all'` | Legacy `mathematics` is explicitly rejected |

### Helper Exports
- `CANONICAL_SUBJECTS: readonly CanonicalSubject[] = ['physics', 'chemistry', 'biology']`
- `SUBJECT_META`: label, color class tokens (Physics Blue, Chemistry Amber, Biology Emerald), icon key.
- `normalizeSubject(raw?: string | null): NormalizedSubjectResult`
- `normalizeCanonicalSubject(raw?: string | null, fallback: CanonicalSubject = 'biology'): CanonicalSubject`
- `normalizeChapterKey(raw?: string | null): string` (lowercased, trimmed, collapsed whitespace/punctuation slug for matching across `/chapter-resources`, `/curriculum`, `/pyq-marked-ncert`, `/study-plan`, and `/ncert-search`)
- `inferBioSub(topicOrChapterTitle?: string | null, explicitStream?: string | null): BioSubFilter`

---

## 3. Persistent `StudyContext` Schema (`src/contexts/StudyContext.tsx`)

Persisted under `localStorage` key `'study_os_context'` (schema-versioned to avoid corrupt legacy payloads):

```ts
export interface LastChapterRef {
  chapterId: string;
  chapterSlug?: string;
  chapterTitle: string;
  ncertClass?: 11 | 12 | null;
}

export interface StudyContextState {
  version: 1;
  activeSubject: CanonicalSubject;
  activeBioSub: BioSubFilter;
  activeClass: 11 | 12 | 'all';
  lastChapterBySubject: Partial<Record<CanonicalSubject, LastChapterRef>>;
}
```

### Context Actions & Lifecycle
- `setActiveSubject(subject: CanonicalSubject)` — resets `activeBioSub` to `'all'` when leaving `biology`, persists to `localStorage`.
- `setActiveBioSub(bioSub: BioSubFilter)` — only applies when `activeSubject === 'biology'` (or switches `activeSubject` to `'biology'`).
- `setActiveClass(cls: 11 | 12 | 'all')`
- `setLastChapter(subject: CanonicalSubject, chapter: LastChapterRef | null)`
- `resetStudyContext()` — resets to defaults (`biology`, `all`, `'all'`, `{}`) and removes `'study_os_context'` from `localStorage`. Invoked cleanly by `AuthContext.logout()` (and post account deletion).
- Safe JSON parse with structural validation: invalid/corrupt `localStorage` data falls back silently to defaults.

---

## 4. Standard 2-Component Pickers

1. **`src/components/study/SubjectContextBar.tsx`**
   - Props: `{ value?: StudySubjectFilter; onChange?: (s: StudySubjectFilter) => void; bioSub?: BioSubFilter; onBioSubChange?: (b: BioSubFilter) => void; showAll?: boolean; showBioSub?: boolean; className?: string }`
   - Uses `StudyContext` by default when controlled props are omitted, or controlled mode for pages supporting `'all'` (e.g., `Analytics`, `DoubtForum`, `NCERTSearch`).
   - Color tokens: Physics Blue, Chemistry Amber, Biology Emerald; progressive sub-pills (`All Biology` | `Botany` | `Zoology`) expand automatically when `biology` is active and `showBioSub !== false`.
2. **`src/components/study/TaxonomyPopoverOrSheet.tsx`**
   - Built strictly on existing shadcn UI primitives: `src/components/ui/popover.tsx`, `src/components/ui/command.tsx`, `src/components/ui/sheet.tsx`, and `src/hooks/use-mobile.tsx` (`useIsMobile`).
   - Desktop (`>= 768px`): `Popover` + `Command` (`CommandInput`, `CommandList`, `CommandEmpty`, `CommandGroup`, `CommandItem`).
   - Mobile (`< 768px`): bottom `Sheet` + `Command` so touch targets and virtual keyboards never clip off-screen.
   - Replaces all plain HTML `<select>` controls on `NCERTSearch.tsx` and `TestSeries.tsx` and powers chapter selection on `LearnHub.tsx` and `QuizStart.tsx`.

---

## 5. Unified Learn Hub (`/app/learn`) & Dual Toppers Merge Strategy

- **Route Registration (`src/App.tsx`):**
  - `/app/learn`
  - `/app/learn/:subject?/:chapterSlug?/:tab?`
  - Supports both URL params and query params (`?subject=physics&chapterId=...&tab=notes&mode=test`).
- **Workspace Hierarchy (`src/pages/LearnHub.tsx`):**
  1. `<SubjectContextBar />` (canonical `physics | chemistry | biology` + `bioSub`)
  2. `<TaxonomyPopoverOrSheet />` (searchable chapter selector hydrated from `/curriculum/:subject/chapters` + `/chapter-resources/:subject/chapters`, persisted to `StudyContext.lastChapterBySubject`)
  3. 6 Resource Tabs (`src/components/ui/tabs.tsx`):
     - `ncert` (`NCERT`): NCERT topics/reader deep-link & chapter topics via `apiService.ncertSearch.getTopics`
     - `notes` (`Notes & Toppers`): Dual Toppers merge using `Promise.allSettled`:
       ```ts
       const [resourcesRes, reactionsRes] = await Promise.allSettled([
         apiService.chapterResources.getChapterDetail(subject, resolvedSlug),
         apiService.curriculum.getResourceReactions(chapterId),
       ]);
       ```
       Healthy branch always renders even if the sibling call rejects or returns 404 (e.g., chapter exists in curriculum reactions but lacks Toppers Essentials bundle, or vice versa). Reuses `ResourceTypeGrid`, `ResourceViewerModal`, and viewers under `src/components/toppers/`.
     - `formulas` (`Formulas`): `apiService.formulas.getTopics(chapterTitle)` + card viewer launch
     - `flashcards` (`Flashcards`): `apiService.flashcards.getChapterDeck(chapterTitle)` + viewer launch
     - `pyqs` (`PYQs`): `apiService.pyqMarkedNCERT.getAllPYQData()` filtered by canonical `subject` + `bioSub` (fixing the `biology` = Botany only bug)
     - `qbank` (`Q-Bank`): `apiService.curriculum.getTopics(subject, chapterId)` launching strictly in `mode: 'test'`
- **Legacy Route Continuity:**
  - `/app/curriculum-browser`, `/app/formula-cards`, `/app/pyq-marked-ncert`, `/app/toppers-essentials/*`, and `/app/ncert-search` remain mounted in `src/App.tsx`, sync with `StudyContext`, and expose non-breaking "Open in Learn Hub" bridges so existing bookmarks and deep-links never 404.

---

## 6. Cross-Cutting Parity Fixes (Batch 1)

- **Language Default `'en'` (`LanguageContext.tsx`, `AuthContext.tsx`, `Profile.tsx`):**
  - `LanguageContext.syncFromStorage()` resets in-memory `language` to `'en'` whenever `localStorage.getItem('preferredLanguage')` is `null` or invalid (fixing stale `'hi'` memory state after logout/account deletion).
  - `Profile.tsx` `normalizePreferredLanguage` already falls back to `'en'`; verified alongside `AuthContext.logout()`.
- **Account Deletion (`apiService.ts`, `Profile.tsx`, `AuthContext.tsx`):**
  - `apiService.auth.deleteAccount = () => api.delete('/auth/account')` (verified live in `core-api-v2/src/routes/authRoutes.js:49`).
  - `Profile.tsx` hides `Go Pro` card and Razorpay checkout modal trigger; adds `Delete Account` card with `src/components/ui/alert-dialog.tsx` confirmation calling `deleteAccount()` -> `logout()` (clearing token, language, and `StudyContext`).
- **Question Rendering & Test Report (`questionNormalization.ts`, `MatchColumnRenderer.tsx`, `NTATestPlayer.tsx`, `TestReport.tsx`, etc.):**
  - Port `trimTrailingEmptyOptions` from `client-app-v2/src/lib/questionNormalization.ts:206-212` into `forge-your-future/src/lib/questionNormalization.ts` and skip empty options in `QuestionRenderer.tsx`, `NTATestPlayer.tsx`, `QuizPlayer.tsx`, `QuizSession.tsx`, `QuizResults.tsx`, and `TestReport.tsx`.
  - Enforce side-by-side `grid-cols-2` Match-Column layout across mobile (`375px`) and desktop (`1280px+`) in `MatchColumnRenderer.tsx` and `NTATestPlayer.tsx` (`MatchRenderer` line 174).
  - Strip `Percentile` badge (`TestReport.tsx:922-926`), omit `AIR Prediction` and `Diagnostic Focus Required`, use `border border-border` on hero `Card` (`TestReport.tsx:905`), and fix Weak Topics `Fix` deep-link (`TestReport.tsx:1215`) from broken `/start-practice?...` to `/app/start-practice?subject=...&topic=...&mode=test`.

---

## 7. Parallel Execution & File-Disjointness Guarantee

| Batch | Parallel Agents | Stories | Shared Files Inside Batch |
|---|---|---|---|
| **Batch 1** | 4 Agents | Story-1, Story-2, Story-3, Story-4 | **ZERO** |
| **Batch 2** | 2 Agents | Story-5, Story-7 | **ZERO** |
| **Batch 3** | 1 Agent | Story-6 | **ZERO** |
