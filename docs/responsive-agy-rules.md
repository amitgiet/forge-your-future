# Rules for every responsive implementation task (read first)

Repo: forge-your-future (Vite + React + TS + Tailwind + shadcn/Radix + framer-motion + react-router `BrowserRouter`/`Routes`).
Plan: `docs/DESKTOP_RESPONSIVE_MASTER_PLAN.md` (read the sections relevant to your task).

HARD RULES
1. Mobile (< 768px) must stay 100% identical: same DOM structure order, same classes, same behaviour. Never remove, rename or edit an existing un-prefixed Tailwind class. You may only ADD `md:` / `lg:` / `xl:` / `2xl:` classes, wrap JSX in a primitive whose mobile output is class-for-class identical, or add new files.
2. No new npm packages. Use what is installed (Tailwind, shadcn/Radix in `src/components/ui`, framer-motion, cmdk, vaul, lucide-react).
3. Same design system: use existing tokens/classes (`bg-card`, `border-border`, `text-primary`, the `#1E3A8A`->`#2563EB` hero gradient, `rounded-[20px]` cards). No new colours or fonts.
4. No hacks: no CSS `zoom`/`scale`, no phone-frame centred on desktop, no duplicate desktop copies of pages, no hiding features on desktop. One DOM per screen, CSS does the layout.
5. Do not edit anything in `~/projects/core-api-v2`. Do not touch `src/marketing`.
6. Do not run tsc, eslint, vitest, vite build, npm install or start servers. Only edit files. The reviewer runs checks.
7. Keep comment density and naming style of surrounding code. TypeScript strict-friendly, no `any` in new code.
8. Breakpoints: md = 768, lg = 1024, xl = 1280, 2xl = 1440. Desktop nav = left sidebar (lg+), icon rail (md), bottom tabs (mobile, unchanged).
9. When finished, print a list of every file you created or changed, and anything you were unsure about. Do not commit.

## The page pattern (established in Phase 3, reuse it)
- Width: keep `max-w-md mx-auto px-4` and ADD `md:max-w-[var(--content-wide)] md:px-6 lg:px-8` (use `--content-default` for text-heavy pages, `--content-narrow` for forms/chat) on the same element. Hero gradient wrapper gets `md:px-6 lg:px-8` and its inner container the same md:max-w, so hero and body align.
- The shell (sidebar/rail + top bar) already gives brand, theme toggle, avatar and navigation at md+. Hide a page's own duplicates with `md:hidden` (never remove from DOM): top-level back-arrow buttons, hero theme toggle, hero profile chip. Keep titles.
- Page root keeps `pb-24/28`; add `md:pb-8`. Add `md:min-h-[calc(100dvh-var(--shell-topbar))]` next to `min-h-screen` when the page root uses it.
- Multi-column: `lg:grid lg:grid-cols-12 lg:gap-5 lg:space-y-0` on the parent, `lg:col-span-*` on children; use `lg:col-start-*`/`lg:row-start-*` for visual reordering so the mobile DOM order never changes. Lists of cards: `md:grid-cols-2 lg:grid-cols-3`. Handle EMPTY/loading states so the grid does not collapse into a lonely narrow column.
- Buttons: never stretch a one-word button across a wide column (`md:max-w-md md:mx-auto` or `lg:w-auto`).
- `fixed bottom-0`/`fixed inset-x-0` bars and `h-screen` on pages inside the shell must not sit under the sidebar: add `md:sticky md:bottom-0 md:inset-x-auto` / `md:static`, and `md:h-[calc(100dvh-var(--shell-topbar))]` where a full-height region is needed.
- Overlays: bottom sheets become right-side sheets or centred dialogs at md+ (use `useBreakpoint()` from '@/hooks/use-breakpoint' to choose the Radix `side`; mobile value stays as it is today).
- Hover/keyboard: add `focus-visible:ring-2 ring-ring` and hover styles only with `md:`/`lg:` prefix; keyboard shortcuts only when `useBreakpoint() !== 'mobile'` and not while typing in input/textarea/select.
- Math/long text: KaTeX blocks get `overflow-x-auto max-w-full`; long titles `min-w-0 truncate`/wrap; never fixed widths on labels (Hindi text is longer).
