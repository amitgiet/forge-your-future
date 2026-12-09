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
