# Story 4: Create Subject Normalizer, Study Context, and Standard Pickers [Story-4 · unpublished]

**What:** Students keep consistent Physics, Chemistry, and Biology with Botany/Zoology filtering across routes through normalized subjects, persistent StudyContext, and searchable chapter pickers.

**User journey:** 1. Student picks Biology and Zoology in SubjectContextBar. 2. Student searches and selects a chapter in TaxonomyPopoverOrSheet. 3. Selection persists across page reloads and routes.

**Screens:** Subject Context Bar, Searchable Taxonomy Picker

**Design (Figma):** none — no Figma link provided

**Business rules:**
- Canonical subjects are strictly `physics`, `chemistry`, and `biology`, with progressive `bioSub` filtering (`all`, `botany`, `zoology`) when `biology` is active.
- Subject normalization maps Botany/Zoology inputs to canonical `biology` plus corresponding `bioSub` and rejects `mathematics`.
- `StudyContext` persists `{ activeSubject, activeBioSub, activeClass, lastChapterBySubject }` in `localStorage`.
- `SubjectContextBar` uses Physics Blue, Chemistry Amber, and Biology Emerald color tokens with an optional `All`/`General` toggle.
- `TaxonomyPopoverOrSheet` provides instant search filtering for chapters and classes across mobile and desktop screens.

**Validation messages:**
None — this story has no input that can fail validation.

**Acceptance criteria:**
- Given raw subject variants or chapter keys, When normalized, Then canonical `physics`, `chemistry`, or `biology` plus `bioSub` values return consistently without `mathematics`.
- Given a student changes subject, `bioSub`, class, or chapter, When navigating or reloading, Then `StudyContext` restores the saved state from `localStorage`.
- Given `SubjectContextBar` and `TaxonomyPopoverOrSheet` render, When Biology is selected, Then Botany/Zoology pills expand and search filtering narrows chapters immediately.

**Reference files (file-disjoint batch ownership):**
- Target (`forge-your-future`):
  - `src/utils/subjectNormalizer.ts` (new — canonical subject, `bioSub`, chapter key normalization)
  - `src/contexts/StudyContext.tsx` (new — `localStorage`-backed `{ activeSubject, activeBioSub, activeClass, lastChapterBySubject }`)
  - `src/components/study/SubjectContextBar.tsx` (new — Physics Blue / Chemistry Amber / Biology Emerald pills + expandable `All Biology | Botany | Zoology` + optional `All`/`General`)
  - `src/components/study/TaxonomyPopoverOrSheet.tsx` (new — searchable picker built on existing `src/components/ui/popover.tsx`, `src/components/ui/command.tsx`, `src/components/ui/sheet.tsx`)
  - `src/App.tsx` (wrap authenticated app routes with `<StudyProvider>`)

**Depends on:** —  
**Sub-tasks:** [frontend.md](frontend.md) · [qa.md](qa.md)  
**Grooming:** not-groomed (last synced never)
