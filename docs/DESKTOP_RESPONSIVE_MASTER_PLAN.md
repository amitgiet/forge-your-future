# NeetForge Web: Tablet + Desktop Responsive Master Plan

Status: **PLAN ONLY. No application code has been changed.** (This file is the only thing written.)
Date: 2026-12-09. Scope: everything under `/app/*` of `forge-your-future`. Marketing site (`src/marketing`) is out of scope.
Backend `core-api-v2`: not touched, nothing in this plan needs a backend change.

---

## 0. Rules this plan obeys

1. Mobile (< 768px) web and the Android APK stay **100% identical** (layout, navigation, behaviour).
2. Same design system: same tokens in `src/index.css`, same gradients, cards, Inter/Plus Jakarta fonts, same Radix/shadcn components.
3. No hacks: no phone-frame centred on a big screen, no CSS `zoom`/`scale`, no per-page duplicate "Desktop" copies, no hiding features on desktop.
4. No new UI library. Everything below is built from what is already installed: Tailwind, shadcn/Radix (`sheet`, `dialog`, `drawer`/vaul, `popover`, `tabs`, `command`/cmdk, `resizable`, `table`, `scroll-area`), framer-motion, react-router (`BrowserRouter` + `Routes`).
   - Only possible new dev dependency: a screenshot test runner (Playwright) for regression checks. It is test tooling, not UI, and needs your OK (see section 9). The built-in browser pane can be used instead.
5. "Mobile unchanged" is enforced by a rule and a check (section 6.1), not by hope.

Note on the APK: `client-app-v2` is a separate React Native app that copies this web UI at ~420px (see `~/projects/MOBILE_WEB_PARITY_TASK.md`). So the web's phone layout is the reference the APK is compared against. Anything that changes the web below 768px would create drift with the APK. That is why all work is additive at `md:` and above. `capacitor.config.ts` (Android WebView pointing at a Lovable URL) is also covered: a phone WebView is < 768px so it gets the untouched mobile layout.

---

## 1. Codebase and architecture audit

### 1.1 Stack
Vite + React 18 + TypeScript, Tailwind (`darkMode: class`, shadcn tokens in HSL CSS variables), Radix UI/shadcn in `src/components/ui` (47 primitives), framer-motion, Redux Toolkit (NeuronZ), React Query (global provider), Axios (`lib/api.ts`, `lib/apiService.ts`), `next-themes`, KaTeX (`MathMarkdown`), `@xyflow/react` + dagre (`MindMapViewer`), Capacitor config. Routing: `BrowserRouter` + `<Routes>` in `src/App.tsx` (**not** the data router, so no route `handle`/nested `loader`s; layouts must be plain layout-route components). All pages are `React.lazy`.

### 1.2 Layout system today (the root problem)
There is **no shared layout**. Every page builds its own frame:

- Page root: `min-h-screen bg-[#F1F5F9] dark:bg-background pb-24|pb-28` (copied into ~45 pages).
- Hero header: `bg-gradient-to-br from-[#1E3A8A] to-[#2563EB]` copied per page, content inside `max-w-md mx-auto px-4`.
- "Card overlaps hero" trick via negative margins (`-mt-7`, `-mt-11`, `-mt-14`) on Dashboard, Profile, Leaderboard.
- Width caps hard-coded per page: `max-w-md` (448px) on Dashboard, Profile, Analytics, Social, Leaderboard, TestSeries, DoubtForum/Detail, QuizGenerator, QuizResults, DailyChallenge, Quiz, QuizSession...; `max-w-lg` on Revision, CustomTestCreate, TestStart, TrackTopic; `max-w-2xl` on the learning-path/challenge pages; `max-w-3xl/4xl/5xl/6xl` on a few viewers. Eight different widths, no system.
- `tailwind.config.ts` -> `container.screens = { sm: "100%", md: "480px" }`: the Tailwind container itself is capped at phone width.
- Viewport units: `h-screen`/`min-h-screen`/`100vh` appear in 110 places across 55 files (includes `NTATestPlayer`, `QuizPlayer`, `AIChatBot`, `MindMapViewer`). Wrong on mobile browsers with dynamic toolbars and wrong for an app shell.
- Only 3 files use `md:`/`lg:` for real: `ui/sidebar.tsx` (unused shadcn), `TestReport.tsx` (`sm:grid-cols-2`), `auth/AuthShell.tsx` (`md:grid-cols-2`). `LearnHub` uses `max-w-4xl` + `sm:grid-cols-2/3`. `FormulaCards` uses `max-w-5xl`.
- `use-mobile.tsx`: one boolean at 768, used only by `ui/sidebar.tsx` and `study/TaxonomyPopoverOrSheet.tsx`.

### 1.3 Navigation today
- `components/BottomNav.tsx`: `fixed bottom-0`, 5 tabs (Home `/app/dashboard`, Learn `/app/learn`, Tests `/app/tests`, Social `/app/social`, Profile `/app/profile`), inner `max-w-md`, safe-area padding, framer-motion `layoutId` indicator.
- It is **imported by each page individually** (28 files): Dashboard, LearnHub, TestSeries, Profile, Analytics, Leaderboard, Social, Revision, RevisionDashboard, FormulaCards, CustomTestCreate, TestReport, Quiz, QuizGenerator, CurriculumBrowser, NCERTSearch, MockAnalyzer, PYQMarkedNCERT, ToppersEssentials, DoubtForum, DoubtDetail, StartPractice, PracticeSession, CreateLearningPath, LearningPathFlow, MyLearningPaths, MyChallenges, TrackTopic.
- Pages with **no** bottom nav (focus/immersive): Splash, Login, Signup, Onboarding, QuizStart, QuizSession, QuizResults, AIQuizSession, TestStart, TestSession, CustomTestSession, DailyChallenge, FlashcardViewer, FormulaCardViewer, FormulaChapterDetail, NCERTReader, PYQTopicViewer, MockPdfViewer, ChatPage, AddFriend, StudyPlanner, CurriculumQuizInstructions, AIAssistant, NotFound.
- Secondary destinations (Revision, Analytics, Study Plan, Doubts, Formulas, Leaderboard, AI Assistant, Daily Challenge, Toppers, NCERT search...) are reachable only through dashboard cards. Fine on a phone; on desktop there is room to expose them.
- Auth gate: `ProtectedRoute` wraps every `/app` route one by one. `/app/curriculum-browser` redirects to `/app/qbank`; `/app/qbank` and `/app/learn` both render `LearnHub` (`qbankOnly` prop for the former).

### 1.4 Styling approach
Tokens in `index.css` (`--primary` blue, `--secondary` indigo, radii `--radius*`, shadows `--shadow-*`, dark theme). Utility classes `.glass-card`, `.nf-card`, `.nf-badge-*`, `.nf-heading`, `.nf-safe-area`. Many pages bypass tokens with hard-coded hex (`#F1F5F9`, `#1E3A8A`, `#2563EB`, `#E2E8F0`) and `dark:` pairs; these stay as they are (changing them risks mobile pixels).

### 1.5 Shared components that matter
`BottomNav`, `ThemeToggle`, `NTATestPlayer` (851 lines, used by `TestSession`, `CustomTestSession`, `Revision`, `QuizResults`), `QuizPlayer`, `QuestionRenderer` + `components/questions/*` (Match, Assertion/Reason, Statement, Syllable chips, Diagram gallery + lightbox), `MathMarkdown` (KaTeX), `flashcards/WebFlipCard3D` + `DiagramLightboxModal`, `toppers/*` (5 viewers: Notes, Podcast, Crossword, Gridlock (`<table>`), Meme gallery, in `ResourceViewerModal`), `study/TaxonomyPopoverOrSheet` (already popover on desktop/sheet on mobile, a pattern to reuse), `AIChatBot`, `MindMapViewer`, `NeuronzDashboard`, `RevisionWidget`, `auth/AuthShell`.

### 1.6 Biggest risk files
`LearnHub.tsx` 3,638 lines, `TestReport.tsx` 1,834, `CurriculumBrowser.tsx` 1,288 (legacy, route now redirects, check if still imported), `TestSeries.tsx` 1,001, `CustomTestCreate.tsx` 942, `NTATestPlayer.tsx` 851, `Profile.tsx` 800.

---

## 2. Responsive strategy

### 2.1 Breakpoints (three tiers, Tailwind screens)

| Tier | Range | Tailwind | Navigation | Content |
|---|---|---|---|---|
| Mobile | 0-767 | base (no prefix) | **Bottom tabs, exactly today's** | Single column, today's widths/paddings |
| Tablet | 768-1023 | `md:` | Left **icon rail** 72px (labels in tooltip) | 2-col grids, content up to ~720-880px, 24px gutters |
| Desktop | 1024-1439 | `lg:` | Left **sidebar** 248px + slim top bar | 2-3 col grids, master-detail, side panels, 32px gutters |
| Wide | 1440+ | `xl:` / `2xl:` | Same as desktop | Content capped at 1280px, optional 3rd column on dashboard/analytics |

Why 768 as the mobile cut: it is already `use-mobile`'s boundary and Tailwind's `md`, so one number everywhere. Large phones in landscape (up to ~900px) get the tablet layout; test player and flashcards handle that explicitly (see screens).

Rules:
- Mobile-first, additive: a screen's existing base classes are never edited during the desktop pass; only `md:`/`lg:`/`xl:` classes are added or wrapped.
- Layout is CSS. A JS hook (`useBreakpoint()` -> `'mobile'|'tablet'|'desktop'`, new file next to `use-mobile.tsx`; `useIsMobile` stays for backwards compatibility) is used only for behaviour CSS can't do: sheet vs popover, keyboard hints, which palette to mount.
- One DOM per screen. No rendering of both a mobile and a desktop tree.
- `tailwind.config.ts`: remove the `md: 480px` container cap (nothing in `src` uses `container` heavily; verified by grep during Phase 1 before removal) and declare screens explicitly (`md 768, lg 1024, xl 1280, 2xl 1440`).

### 2.2 Layout tokens (added to `index.css`, light/dark neutral)

```
--shell-sidebar: 248px;  --shell-rail: 72px;  --shell-topbar: 64px;
--content-narrow: 640px; --content-default: 960px; --content-wide: 1280px;
gutter: 16px (mobile, unchanged) / 24px (md) / 32px (lg)
```

### 2.3 New shared layout primitives (`src/components/layout/`)

| Primitive | Replaces | Mobile output |
|---|---|---|
| `AppShell` (layout route, `<Outlet/>`) | nothing on mobile; adds sidebar/rail/top bar at md+ | Renders only `<Outlet/>` + the existing bottom nav. Same DOM order, same classes as today |
| `SideNav` (lg+) / `SideRail` (md) | per-page BottomNav on desktop | `hidden` below md |
| `TopBar` (md+) | hero-right controls (theme toggle, streak, avatar) + new global search | `hidden` below md |
| `PageContainer size="narrow|default|wide"` | the 8 hard-coded `max-w-*` wrappers | Resolves to the screen's *current* `max-w-*` below md (prop `mobileMax`, default `md`), grows at md+ |
| `PageHero` | the copy-pasted gradient header | Same markup/classes as today at base; at md+ becomes full-bleed within the content column |
| `CardGrid`, `TwoPane`/`SplitPane` | ad-hoc grids | 1 column at base |
| `ResponsiveSheet` | bottom sheets / right sheets | Mobile: same bottom drawer/sheet as today. md+: Popover (small), Dialog (medium) or side Sheet (large) |
| `StickyActionBar` | fixed bottom CTA bars | Mobile: unchanged fixed bar. md+: sticky inside content column |
| `navConfig.ts` | duplicated nav arrays | single list: 5 primary + secondary group |

### 2.4 Routing structure (stays react-router `Routes`, no data router)

Today every route is `<ProtectedRoute><Page/></ProtectedRoute>`. New: nested layout routes inside the same `<Routes>`:

```
/app/login, /signup, /splash, /onboarding   -> AuthLayout (existing AuthShell/own markup)
/app/* (authed) -> <ProtectedRoute><Outlet/></ProtectedRoute>
   ├─ <ShellLayout mobileNav>      28 pages that show BottomNav today
   ├─ <ShellLayout mobileNav={false}>  "support" pages: have sidebar on desktop, no bottom nav on mobile (as today)
   └─ <FocusLayout>                no sidebar at any size: test player, quiz/test sessions, viewers
```

Paths do not change, so deep links, `legacyAppRoots` redirects, and the APK/web parity map keep working. Because a layout route only renders `<Outlet/>` on mobile, the mobile tree is the same.

Minimal-risk order: **Phase 2 does not edit the 28 pages for navigation.** `BottomNav` gets `md:hidden` and the shell adds the desktop nav; pages keep importing BottomNav (hidden on md+). The imports are cleaned up in the last phase.

### 2.5 Dialogs, drawers, sheets
Rule: bottom sheets/drawers are a mobile pattern. At md+: small choice lists -> Popover; forms/confirmations -> centred Dialog (max-w-lg); filter/detail panels -> right Sheet or an inline side panel. Delivered once via `ResponsiveSheet`, then adopted in LearnHub Filters, QuizStart, NCERTSearch (10 Sheet usages), TestSeries, Profile, FormulaCardViewer, NTATestPlayer palette, MemeGallery.

### 2.6 Typography and spacing
Mobile sizes untouched. Desktop: keep body 14-16px, lift headings one step at `lg` only where text now sits in wide cards; line-length cap 65-75ch for reading surfaces (notes, NCERT, question text). Spacing scale same 4px grid; gutters 16/24/32; card padding `p-4 -> lg:p-5/6`; grid gaps `gap-3 -> lg:gap-4/5`.

### 2.7 Cross-cutting behaviours (all screens)
- Keyboard: Tab order + `:focus-visible` rings, sidebar items are real links, skip-to-content, Esc closes dialogs, Cmd/Ctrl+K command palette (`ui/command.tsx`), shortcut hints only on `(hover:hover) and (pointer:fine)`.
- Hover states only under hover-capable media; touch targets stay >= 44px on tablet (touch).
- Scroll model: window scroll for normal pages (existing sticky headers keep working); `100dvh` + internal scroll only on focus screens. New code never uses `100vh`; existing `h-screen` on focus screens changed to `h-dvh` **only at md+** (mobile keeps current value, so the APK is untouched).
- Resize/rotate mid-session never remounts a page or resets state (test answers, flashcard index, quiz progress): nav swap is CSS-only.
- Math/LaTeX: KaTeX display equations get `overflow-x-auto` wrapper with `max-w-full`; never wrapped mid-formula; font size inherits (no scaling). Tested with long equations and Hindi + LaTeX mixed.
- Images/diagrams: `max-w-full h-auto object-contain`; lightboxes use full viewport at md+ with wheel zoom/drag; question images keep intrinsic ratio (no blurry upscaling past natural width).
- Toasts: Sonner/Toaster position `bottom-right` at md+, unchanged on mobile.
- Dark mode: new surfaces use existing tokens only.
- i18n: `LanguageContext` Hindi strings are longer; no fixed widths on labels, use `min-w-0` + `truncate`/wrap.
- Safe-area: only bottom nav / focus bars keep `env(safe-area-inset-*)`; desktop ignores it.
- SEO/prerender: `/app` is behind login; `scripts/prerender.mjs` unaffected.

---

## 3. Screen-by-screen breakdown

Format: **Route / file** (size). Mobile today -> Tablet (md) -> Desktop (lg+). Edge cases.
Layout group: S = ShellLayout with bottom nav on mobile, S0 = ShellLayout without mobile nav (support page), F = FocusLayout.

### 3.1 Entry and auth

| Route / file | Mobile today | Tablet | Desktop | Edge cases |
|---|---|---|---|---|
| `/app` Splash (`Splash.tsx`, 99) F | Full-screen splash, `min-h-screen` | Same, centred | Same, centred brand block | Auth redirect timing; `min-h-dvh` at md+ |
| `/app/login`, `/app/signup` (`Login`, `Signup`, `auth/AuthShell`, `AuthField`) F | Single card, `max-w-md` | Already `md:grid-cols-2` | 2-col: brand/benefits panel left, form right; max-w-5xl | Autofill, password managers, Enter submit, error text wrap, OTP input widths |
| `/app/onboarding` (`Onboarding.tsx`, 326; `OnboardingOld.tsx` dead?) F | Stepper cards, `max-w-md`, grids 2-3 cols | Card centred ~640px | Left progress rail with step names, right form; option grids 3-4 col | Long exam-year lists, back/next keyboard, confirm `OnboardingOld` is unrouted before deleting |
| `*` NotFound, `Index` F | Centred message | same | same + link back to dashboard | - |

### 3.2 Home and account

| Route / file | Mobile today | Tablet | Desktop | Edge cases |
|---|---|---|---|---|
| `/app/dashboard` (`Dashboard.tsx`, 354 + `DashboardSkeleton`, `RevisionWidget`, `ActiveChallenges`, `DailyChallengeCard`) S | Hero gradient with greeting, theme toggle, streak chip; `-mt-11` overlapping Overall Progress (3-col stats) then card stack, `max-w-md` | Hero full-width, 2-col card grid | 12-col grid (wide): left 8 = progress + quick-start + study cards, right 4 = revision due, challenges, streak; hero right controls move to TopBar | Skeleton must match both layouts (no layout jump); missing `qbankStats` hides "of N"; long names truncate |
| `/app/profile` (`Profile.tsx`, 800) S | Gradient header, avatar card, XP bar, 4 stat tiles, Academic Info, Achievements, `-mt-14`, Sheet/Dialog for edit | 2-col | Left: identity + XP + stats; right: Academic info + Achievements grid (4-col); Edit -> Dialog (was full sheet) | Avatar upload, plan badges, many achievements, delete-account link, form validation errors |
| `/app/leaderboard` (`Leaderboard.tsx`, 288) S | Tabs (Today/Week/All), podium, DPP CTA | Podium + list | Podium left, ranks 4+ as `ui/table` right; DPP CTA sticky in column | Ties, <3 users (empty podium slots as in screenshot), 100+ rows virtual/limit |
| `/app/analytics` (`Analytics.tsx`, 443) S | Accuracy ring, By subject bars, weekly bar chart, focus chapters with subject chips | 2-col | 12-col: ring + subject + weekly in one row; focus chapters (8) + legend (4); chart tooltips on hover | Zero data states, 8-week chart labels overlap, many chapters (scroll in card) |

### 3.3 Learn: Q-Bank, notes, formulas, flashcards, revision

| Route / file | Mobile today | Tablet | Desktop | Edge cases |
|---|---|---|---|---|
| `/app/learn[/:subject/:chapterSlug/:tab]` and `/app/qbank[...]` (`LearnHub.tsx`, 3,638; `qbankOnly`) S | Sticky themed header (subject pills Physics/Chemistry/Biology, All/Botany/Zoology, chapter dropdown), tab bar (Q-Bank / Flashcards / Formulas / Notes & Toppers), chapter list, Filters bottom sheet, `max-w-4xl` | Same structure, 2-col chapter cards, filter as side Sheet | **Master-detail**: left 320px sticky (subject switch + searchable chapter list replacing the dropdown), right = tabs + content; Q-Bank cards 2-col, formula/flashcard decks `lg:grid-cols-3 xl:grid-cols-4`; Filters become a persistent right panel with sticky "Practice N Qs" | URL params stay the source of truth (deep links, back button); 53 chapters list virtual/scroll; 14k-question counts format; Hindi names; **prerequisite: split file** (see 4.4) |
| `/app/formula-cards` (`FormulaCards.tsx`, 414) S | Toggle Formulas/Flashcards, subject chips, "Spaced repetition due" banner, horizontal deck rows (`max-w-5xl`) | deck rows wrap 3-col | Rows become wrapped grids `lg:grid-cols-4 xl:grid-cols-5`; banner full-width strip, CTA right; horizontal scroll remains only on mobile | Subject with 1 deck, 1,587-card counts, empty due state |
| `/app/formula-cards/:chapterId` (`FormulaChapterDetail.tsx`, 215) F->S0 | Back header, filter chips (All, Need Revision, Bookmarks, Not Seen, Memorized), topic cards | 2-col | 3-col topics, chips inline in header | Progress bar math, topics with 1 card |
| `/app/formula-cards/viewer` (`FormulaCardViewer.tsx`, 459) F | Swipeable image card, counter 1/51, menu, bottom actions (bookmark/Memorized/Need Revision) | Larger image, actions below | Two-pane: large zoomable image left (fit height), right column = card list/thumbnails + actions; **arrow keys** prev/next, M memorize, R revise, B bookmark | Tall/wide diagrams, pinch zoom on touch vs wheel zoom, swipe must not trigger on desktop mouse drag selecting text |
| `/app/formula-cards/flashcard-viewer`, `/app/flashcards/viewer` (`FlashcardViewer.tsx`, 501 + `WebFlipCard3D`, `DiagramLightboxModal`) F | Header progress, EN toggle, bookmark, flip card, Again/Hard/Got It fixed footer | Card centred max ~640px | Card centred, rating buttons inline under card (not window-wide bar), keys: Space flip, 1/2/3 rate, arrows; optional deck list on xl | 3D flip with `prefers-reduced-motion`; diagram zoom; long answer text scroll inside card; state kept on resize |
| `/app/revision` (`Revision.tsx`, 420; embeds `NTATestPlayer` for micro-quiz), `/app/revision-dashboard`, `/app/revision/track` (`RevisionDashboard` 13, `TrackTopic`, `TrackChapter`, `NeuronzDashboard`) S | Subject tabs, "due now" card, NeuronZ ladder L1..L5 cards (`max-w-lg`) | ladder 2-col | Left 2/3 ladder grid, right sticky progress + due card; micro-quiz opens as focus layout | Level 0 counts, 211 due items, auto-start (`autoStart=1`) param must survive layout change |
| `/app/toppers-essentials/*` (`ToppersEssentials.tsx`, 366 + `toppers/*`, viewers Notes/Podcast/Crossword/Gridlock/MemeGallery, `ResourceViewerModal`) S | Subject picker -> chapter list -> resource type grid -> modal viewer | 2-col | Left subject/chapter column, right resource grid; viewer modal -> large Dialog (max-w-5xl) or right sheet | Gridlock is a real `<table>` (needs `overflow-x-auto`, sticky header); crossword grid sizing; audio player; meme gallery lightbox; nested wildcard route params |
| `/app/ncert-search`, `/app/ncert-reader` (`NCERTSearch` 649, `NCERTReader` 92) S / F | Search bar, results, 10 Sheet usages for filters/results, fixed bits, `max-w-3xl` | 2-col results | Left filters panel (replacing sheets), results centre; reader: `max-w-6xl` already, add side TOC + reading width 65ch | PDF/page images large, long search results, fixed bars z-index vs sidebar |
| `/app/pyq-marked-ncert`, `/:topicId` (`PYQMarkedNCERT` 239, `PYQTopicViewer` 233) S / F | Topic list `max-w-lg` / sticky viewer `max-w-4xl` | 2-col topic grid | Topic list grid 3-col; viewer: content + question side panel | Marked-NCERT image zoom |
| `/app/curriculum-quiz-instructions` (`CurriculumQuizInstructions.tsx`, 155) S0 | Instruction card `max-w-3xl`, 2-4 col option grid | Centred | Centred 2-col (instructions left, start summary right) | - |
| `/app/study-plan` (`StudyPlanner.tsx`, 504) S0 | Planner cards, calendar-like list | 2-col | Week grid view + task list side-by-side | Date pickers (`calendar.tsx`), timezone, long task names |
| `/app/doubts`, `/app/doubts/:id` (`DoubtForum` 345, `DoubtDetail` 318) S | List with sticky header + fixed composer, `max-w-md` | 2-col | **Split pane**: list left (380px), detail right via nested outlet (same routes; mobile keeps 2 pages) | Image uploads, long threads, composer sticky inside pane |
| `/app/learning-path/:id`, `/app/create-learning-path`, `/app/my-learning-paths` (`LearningPathFlow` 365, `CreateLearningPath` 231, `MyLearningPaths` 168) S | `max-w-2xl` steps/cards | centred ~720 | Create: form left + live preview right; flow: roadmap with node list (xyflow viewer if used); list: 2-3 col cards | Mind map (`MindMapViewer`, xyflow) must fill container, `h-screen` -> container height |
| `/app/ai-assistant` (`AIAssistant` 9 -> `AIChatBot` 613) F->S0 | Full-screen chat | Chat centred | Left: conversation history; centre: chat (`max-w-3xl`); composer sticky | Streaming text growth, code/math blocks overflow, long markdown tables |

### 3.4 Tests, quizzes, practice (highest risk)

| Route / file | Mobile today | Tablet | Desktop | Edge cases |
|---|---|---|---|---|
| `/app/tests`, `/app/tests/:seriesKey`, `/app/tests/:seriesKey/:typeKey` (`TestSeries.tsx`, 1,001; one file serves 3 routes) S | Gradient header + search + All/Chapter series toggle, Custom Test Generator banner, series cards with progress, nested lists, `max-w-md` | 2-col series | `lg:grid-cols-2 xl:3`; banner as wide hero strip; test list inside a series as row table (name, Qs, duration, status, Start); filters in header | 344 tests -> pagination/virtual, search empty state, completed/in-progress states |
| `/app/tests/pdf-viewer` (`MockPdfViewer` 78) F | Embedded PDF `max-w-6xl` | full | full-height viewer | Large PDF memory, iOS/Android WebView fallback |
| `/app/test/start/:testId` (`TestStart` 160) S0 | Instruction card `max-w-lg` | centred | 2-col: instructions left, test summary + Start right | Language select, agree-checkbox |
| `/app/test/custom/create` (`CustomTestCreate` 942) S | 4-step wizard: subject, chapter (search + list), topics (accordion with counts), config (mode, difficulty, NCERT toggle, count) `max-w-lg` | Wizard wider | **Single page, 2 columns**: left sections 1-3 (subject chips, chapter list and topic list side by side), right sticky "Your test" summary + config + Start. Same state/reducer; steps become sections, progress rail on left | 18 chapters x 12 subtopics counts, "~58 Qs" estimator, back-nav keeps selections, slider keyboard |
| `/app/test/session/:attemptId`, `/app/test/custom-session` (`TestSession` 148, `CustomTestSession` 236 + `NTATestPlayer` 851 + `QuestionPalette`) F | Compact header (title, timer, section badge, Q n/N, palette sheet button, Submit), one question card, bottom action bar, palette in right Sheet, submit AlertDialog | Same as mobile with wider card; palette stays sheet if width < 900 | **3-zone NTA CBT layout**: top bar (title, section tabs, timer, Submit), centre question (max ~820px) with inline actions row (Save & Next, Mark & Next, Clear, prev/next), **persistent right palette 320px** (same `QuestionPalette`, legend, per-section counts); keys N/P next-prev, M mark, C clear, 1-4 select, Shift+Enter submit dialog | Resize across 1024 keeps current Q/answers/timer (palette container swaps, not state); `h-dvh` at md+; long questions with LaTeX/images scroll in centre only, palette scrolls independently; numeric/match/assertion types fit; tab visibility timer; confirm-submit dialog centred; keyboard must not fire while typing in numeric input |
| `/app/test/report/:attemptId` (`TestReport` 1,834; `lib/testReportAnalytics`) S | Long vertical report: score summary, section tables, charts, per-question review with LaTeX, `sm:grid-cols-2` bits | 2-col sections | Summary strip (score, rank, accuracy, time), 2-col analytics (section, topic, time), question review as filterable list with side detail; tables use `ui/table` with sticky header | Huge attempt (180 Qs), `MathMarkdown` in review, empty analytics, print/PDF; **split file first** |
| `/app/quiz` (`Quiz` 284) S, `/app/quiz-generator` (`QuizGenerator` 515) S, `/app/quiz-start` & `/app/quiz/start` (`QuizStart` 258) S0, `/app/quiz-session` (`QuizSession` 710 + `QuizPlayer` 596 + `QuestionRenderer`) F, `/app/quiz-results` (`QuizResults` 387) S0, `/app/ai-quiz-session` (`AIQuizSession` 166) F | `max-w-md` single column, 6-7 grids on generator, Sheet in QuizStart, fixed bars | centred 640-720 | Generator: form left + summary/preview right; Start: summary 2-col; Session: question card centred (max ~760) + right side panel (progress, timer, navigator); Results: score card + breakdown side by side | Per-type question renderers (match columns, syllable chips) need width-aware layouts, drag/drop with mouse; LaTeX overflow; autostart params |
| `/app/start-practice`, `/app/practice-session/:challengeId`, `/app/my-challenges` (`StartPractice` 277, `PracticeSession` 335, `MyChallenges` 191) S | `max-w-2xl` cards | centred 720 | StartPractice: 2-col subject/topic + summary; PracticeSession: question + side panel; MyChallenges: 2-3 col cards | Challenge expiry states |
| `/app/daily-challenge` (`DailyChallenge` 611, uses `MathMarkdown`) F->S0 | Single question flow `max-w-md` | centred | Question centred + side panel (streak, timer, leaderboard peek) | LaTeX, timer, completed state |
| `/app/mock-analyzer` (`MockAnalyzer` 214) S | Upload/analyze, `max-w-md` | 2-col | Upload zone left, results right | File upload types/size errors |

### 3.5 Social

| Route / file | Mobile today | Tablet | Desktop | Edge cases |
|---|---|---|---|---|
| `/app/social` (`Social.tsx`, 339) S | Gradient header, tabs, friends/chats lists `max-w-md` | list | **Split pane**: left chats/friends, right conversation (`ChatPage` content rendered in pane) | Unread badges, empty inbox, socket (`useSocket`) reconnect |
| `/app/chat/:chatId` (`ChatPage` 213) F->pane | Full-screen chat, sticky header + composer, bubbles `max-w-[70%]` | same | Rendered inside Social right pane (same route; below lg stays full page) | Long messages, images, scroll anchoring |
| `/app/add-friend` (`AddFriend` 184) S0 | Search + results `max-w-2xl` | centred | Dialog from Social on desktop, page remains for deep link | - |

### 3.6 Global modals/drawers inventory (all go through `ResponsiveSheet`)
LearnHub Filters, `TaxonomyPopoverOrSheet`, QuizStart sheet, NCERTSearch sheets, TestSeries sheet/dialog, Profile edit, FormulaCardViewer menu, NTA palette sheet + submit AlertDialog, MemeGallery, `ResourceViewerModal`, DiagramLightbox (x2), Toaster/Sonner.

---

## 4. Implementation approach details

### 4.1 Guaranteeing mobile does not change
- Rule: in the desktop pass, a diff may only (a) add `md:`/`lg:`/`xl:`/`2xl:` classes, (b) wrap existing JSX in a primitive whose mobile output is class-for-class identical, (c) add new files.
- Automated check script `scripts/check-mobile-safe.mjs` (new, plain Node): scans `git diff` for removed/changed non-prefixed class tokens in `className` of touched files and fails the check. Reviewed manually when it flags a legit refactor.
- Screenshot regression: every route captured at 390 and 360 before (Phase 0) and after each phase; pixel diff must be 0 (light, dark, Hindi).

### 4.2 AppShell specifics
- Desktop content column: `lg:pl-[var(--shell-sidebar)]` / `md:pl-[var(--shell-rail)]`; BottomNav `md:hidden`; sticky page headers get `top-0` still valid because the top bar is `sticky` above content and pages' sticky headers use `md:top-[var(--shell-topbar)]`.
- Sidebar active state mirrors BottomNav's `startsWith` logic (Learn, Tests) plus secondary routes.
- Sidebar collapse remembered in `localStorage` (try/catch), default expanded at lg, rail at md.
- Reuse the existing shadcn `ui/sidebar.tsx` only if its cookie + `useIsMobile` semantics do not conflict with our bottom-nav mobile; otherwise a thin custom `SideNav` is simpler and safer (decision in Phase 2 spike, same stack either way).

### 4.3 Test player specifics
- Extract `QuestionPalette` (already a sub-component) to its own file; mount it inline in a right column at `lg+`, inside `Sheet` below. Same props, same state, so resize never remounts the player body.
- Replace `h-screen` with `h-screen md:h-dvh`; keyboard handlers in one `useEffect`, disabled when focus is in `input/textarea/select`.
- Section tabs at md+ come from the same `sections` array used by the palette.

### 4.4 Splitting giant files first (no visual change, own commits)
`LearnHub.tsx` -> `pages/learn/` (`LearnHubShell`, `QBankTab`, `FlashcardsTab`, `FormulasTab`, `NotesTab`, `FiltersPanel`, `useLearnHubState`). `TestReport.tsx` -> `pages/test-report/*`. `CustomTestCreate.tsx` -> step components + shared state hook. Each split must produce a zero-diff screenshot on mobile before layout work starts. Check whether `CurriculumBrowser.tsx` (1,288 lines, route now redirects) and `OnboardingOld.tsx`, `Index.tsx` are dead; if dead, they are skipped (deletion is a separate decision).

---

## 5. Phased roadmap with exact files

**Phase 0: Baseline and safety net** (no app code)
- New: `scripts/responsive-shots.mjs`, `scripts/check-mobile-safe.mjs`, `docs/responsive-baseline/` (screenshots, git-ignored if large).
- Output: before-images of all ~45 routes at 360/390/768/1024/1280/1536, light + dark. Seed test account data required (screens need data).

**Phase 1: Foundations** (no visible change anywhere)
- Edit: `tailwind.config.ts` (screens, drop container 480 cap), `src/index.css` (layout tokens only, additive), `src/hooks/use-mobile.tsx` (keep) + new `src/hooks/use-breakpoint.ts`, `src/components/ui/sonner.tsx` (position by breakpoint, md+ only).
- New: `src/components/layout/{PageContainer,PageHero,CardGrid,SplitPane,ResponsiveSheet,StickyActionBar,navConfig}.tsx(ts)`.
- Exit: build passes, mobile diff = 0, primitives exercised on one hidden lab route removed before merge.

**Phase 2: App shell and navigation**
- Edit: `src/App.tsx` (layout routes: `ShellLayout`, `FocusLayout`, auth group), `src/components/BottomNav.tsx` (add `md:hidden`, no other change), `src/components/ProtectedRoute.tsx` (reuse as layout), `src/components/ThemeToggle.tsx` (placement only).
- New: `src/components/layout/{AppShell,ShellLayout,FocusLayout,SideNav,SideRail,TopBar,CommandPalette}.tsx`.
- Exit: all 5 primary + secondary destinations reachable at md/lg; resize keeps page state; no per-page edits yet; mobile diff = 0.

**Phase 3: Pilot screens (freeze the patterns)**
- Edit: `pages/Dashboard.tsx`, `DashboardSkeleton.tsx`, `RevisionWidget.tsx`, `ActiveChallenges.tsx`, `DailyChallengeCard.tsx`, `pages/Profile.tsx`, `pages/Leaderboard.tsx`, `pages/Analytics.tsx`.
- Exit: you review at 768 and 1280; the primitives' API is frozen after this.

**Phase 4: Core study screens**
- 4a (split, zero visual change): `pages/LearnHub.tsx` -> `pages/learn/*`.
- 4b layouts: `pages/learn/*`, `components/study/{TaxonomyPopoverOrSheet,SubjectContextBar}.tsx`, `pages/Revision.tsx`, `RevisionDashboard.tsx`, `TrackTopic.tsx`, `components/{NeuronzDashboard,TrackChapter}.tsx`, `pages/FormulaCards.tsx`, `FormulaChapterDetail.tsx`, `FlashcardViewer.tsx`, `FormulaCardViewer.tsx`, `components/flashcards/*`, `components/questions/DiagramLightboxViewer.tsx`, `pages/ToppersEssentials.tsx`, `components/toppers/**`, `pages/NCERTSearch.tsx`, `NCERTReader.tsx`, `PYQMarkedNCERT.tsx`, `PYQTopicViewer.tsx`, `CurriculumQuizInstructions.tsx`, `components/MathMarkdown.tsx` (overflow wrapper only).

**Phase 5: Test and quiz screens (exam-critical, most testing)**
- 5a: `components/NTATestPlayer.tsx` (+ extract `QuestionPalette`), `pages/TestSession.tsx`, `CustomTestSession.tsx`, `components/QuizPlayer.tsx`, `QuestionRenderer.tsx`, `components/questions/*`.
- 5b: `pages/TestSeries.tsx`, `TestStart.tsx`, `CustomTestCreate.tsx` (+ step split), `MockPdfViewer.tsx`, `MockAnalyzer.tsx`.
- 5c: `pages/TestReport.tsx` (split then layout), `lib/testReportAnalytics.ts` (no logic change).
- 5d: `pages/Quiz.tsx`, `QuizGenerator.tsx`, `QuizStart.tsx`, `QuizSession.tsx`, `QuizResults.tsx`, `AIQuizSession.tsx`, `StartPractice.tsx`, `PracticeSession.tsx`, `MyChallenges.tsx`, `DailyChallenge.tsx`.
- Exit: a full 180-question mock completed on desktop keyboard-only; resize mid-test keeps state; report renders with LaTeX.

**Phase 6: Secondary screens**
- Edit: `pages/Social.tsx`, `ChatPage.tsx`, `AddFriend.tsx`, `DoubtForum.tsx`, `DoubtDetail.tsx`, `StudyPlanner.tsx`, `CreateLearningPath.tsx`, `LearningPathFlow.tsx`, `MyLearningPaths.tsx`, `components/MindMapViewer.tsx`, `pages/AIAssistant.tsx`, `components/AIChatBot.tsx`, auth: `components/auth/AuthShell.tsx`, `pages/Login.tsx`, `Signup.tsx`, `Onboarding.tsx`, `Splash.tsx`, `NotFound.tsx`.

**Phase 7: Hardening and cleanup**
- Remove per-page `<BottomNav/>` imports (28 files) in favour of shell-owned nav (mobile output identical), replace remaining `h-screen` at md+, delete dead pages if approved.
- Checks: Hindi/long text, 125%/150% zoom, dark mode, keyboard-only pass, axe a11y, Lighthouse, final pixel diff < 768 = 0, bundle size compare (shell must not bloat the main chunk), update the mobile-parity doc ("desktop-only; nothing to port to `client-app-v2`").

Each phase = its own branch/commits; `tsc`, `eslint`, `vitest` and `vite build` run **one at a time** (machine limit), never together with the dev server or screenshot runs.

---

## 6. Testing matrix

Widths: 360, 390, 768, 820, 1024, 1280, 1440, 1920. Themes: light, dark. Language: EN, HI. Zoom: 100/125/150. Input: mouse+keyboard, touch (tablet emulation). States: loading, empty, error, long data, no-network. Special: resize during test/flashcard, rotate tablet, browser back/forward on master-detail routes.

## 7. Risks and mitigations

| Risk | Mitigation |
|---|---|
| Mobile drift vs APK | additive-only rule, class-diff check, pixel diff gate per phase |
| `LearnHub`/`TestReport` size | split first with zero-diff proof |
| Test player regressions in a live exam product | Phase 5 last among core, feature-flag the 3-zone layout behind a build constant for one release |
| Sticky headers vs new top bar | offsets via CSS var, verified per page in Phase 3 |
| `100vh` bugs | `dvh` at md+ only |
| Per-page `pb-24/28` (space for bottom nav) wasted on desktop | `md:pb-8` added per page as part of its phase |

## 8. Definition of done
Every route in section 3 reviewed at all widths; mobile pixel-identical to baseline; no page's outermost wrapper is a bare `max-w-md/lg` at md+; keyboard usable test player/flashcards/learn hub; zero new UI libraries.

## 9. Decisions I need from you
1. Desktop nav: **left sidebar + slim top bar** (recommended) or top navbar only?
2. Tablet: icon rail (recommended) or keep bottom tabs until 1023px?
3. Test player: persistent right palette at >= 1024 (recommended) or keep slide-over?
4. Custom test builder: one-page two-column on desktop (recommended) or keep wizard?
5. Screenshot tooling: allow Playwright as a devDependency, or use the built-in browser pane manually?
6. OK to ship the new test-player layout behind a temporary flag for the first release?
7. Dead code (`OnboardingOld`, `Index`, `CurriculumBrowser`): leave alone or clean up in Phase 7?
