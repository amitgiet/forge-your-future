# Pre-Code STOPs & External Blockers (`web-sync-study-os`)

## Code-Fixable Stories: **0 STOPs**
All 7 stories (`Story-1` through `Story-7`) in `forge-your-future` are **100% unblocked** for immediate coding:
- **Backend Endpoints Verified Live (`core-api-v2`):**
  - `DELETE /api/v1/auth/account` exists in `core-api-v2/src/routes/authRoutes.js:49` -> `authController.js:382`.
  - `/chapter-resources/*`, `/curriculum/*`, `/pyq-marked-ncert/*`, `/study-plan/*`, `/ncert-search/*`, `/formulas/*`, `/flashcards/*`, `/analytics/*`, `/doubts/*` are already consumed by `src/lib/apiService.ts` and `src/lib/api.ts`.
- **UI Primitives Verified Present (`forge-your-future`):**
  - `alert-dialog.tsx`, `command.tsx`, `popover.tsx`, `sheet.tsx`, `tabs.tsx` already exist under `src/components/ui/`.
- **Mobile Parity References Verified Present (`client-app-v2`):**
  - `src/lib/questionNormalization.ts`, `src/components/questions/MatchColumnRenderer.tsx`, `app/(auth)/(tabs)/profile.tsx`, `app/(auth)/(tabs)/index.tsx`, `app/(auth)/curriculum/quiz-instructions.tsx`, `app/(auth)/study-plan.tsx`.

---

## External / Credential STOPs (Out of Scope — Do Not Block Web Coding)
These apply only to mobile/release or deferred billing work and do **not** block any batch in `web-sync-study-os`:
1. **Firebase `google-services.json` & Android Release Keystore:** Required only for Android Play Store production builds (`client-app-v2`), not used by `forge-your-future` React web build.
2. **Razorpay Live Checkout Keys:** Pro upgrade banners & checkout triggers are intentionally hidden in `Story-2` (`REQ-WS-002`) until billing launch approval.
3. **AI Tutor / AI Quiz Generator / Mock Scorecard AI Scan:** Intentionally hidden from navigation & Dashboard (`Story-1`, `Story-6`) until AI endpoints pass launch readiness.
