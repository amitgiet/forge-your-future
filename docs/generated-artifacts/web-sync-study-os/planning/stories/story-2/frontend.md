# Frontend Spec — Story 2: Add Profile Account Deletion and Hide Pro Upgrade

**Execution Batch:** Batch 1 (Parallel Agent 2 — file-disjoint)  
**Parity References (`client-app-v2`):**
- `/home/bharatkumarkhati/projects/client-app-v2/app/(auth)/(tabs)/profile.tsx` (`handleDeleteAccount` at L140–167 calling `apiService.auth.deleteAccount()` + `logout()`)
- Verified live backend route: `core-api-v2/src/routes/authRoutes.js:49` (`router.delete('/account', deleteAccount)` mounted under `/api/v1/auth`).

---

## Locked Target Files & Exact Edits

1. **`src/lib/apiService.ts`**
   - Inside `auth` object (L5–24), add:
     `deleteAccount: () => api.delete('/auth/account'),`

2. **`src/pages/Profile.tsx`**
   - Hide the `Go Pro` card (`profileData?.subscription?.plan === 'free'` block at L540–565) and Razorpay `showUpgradeModal` overlay/handlers (L631–726) behind a constant `const BILLING_ENABLED = false;` (or remove JSX triggers while preserving clean TS compile with zero unused-symbol errors). Also hide referral copy mentioning Pro upgrade if needed or keep referral code read-only without upgrade modal triggers.
   - Add `deletingAccount` + `deleteDialogOpen` + `deleteError` state and import `AlertDialog`, `AlertDialogAction`, `AlertDialogCancel`, `AlertDialogContent`, `AlertDialogDescription`, `AlertDialogFooter`, `AlertDialogHeader`, `AlertDialogTitle` from `@/components/ui/alert-dialog`.
   - Render a destructive **Delete Account** button below **Logout** (L621–628) opening the confirmation `AlertDialog`.
   - On confirm, call `await apiService.auth.deleteAccount()`, then `await logout()`. On catch, show `error?.response?.data?.error || error?.response?.data?.message || 'Failed to delete account'` without calling `logout()`.
   - Verify `normalizePreferredLanguage` (L64, L116) defaults to `'en'` whenever `preferredLanguage` is missing/invalid.

3. **`src/contexts/LanguageContext.tsx`**
   - Keep initial state `stored === 'hi' ? 'hi' : 'en'` (L229–232).
   - Update `syncFromStorage` (L241–246) so when `localStorage.getItem(LANGUAGE_STORAGE_KEY)` is removed (`null`) or not `'hi'`, `setLanguageState('en')` runs instead of leaving stale `'hi'` in React state after logout/deleteAccount.

4. **`src/contexts/AuthContext.tsx`**
   - In `logout()` `finally` block (L94–99):
     - Clear `localStorage.removeItem('token')`, `localStorage.removeItem('preferredLanguage')`, `localStorage.removeItem('study_os_context')`.
     - Dispatch `window.dispatchEvent(new Event('preferred-language-changed'))` so `LanguageProvider` resets to `'en'` immediately.
   - Ensure `syncPreferredLanguage` (L34–39) falls back cleanly to `'en'` when profile has no valid `preferredLanguage` (or removes stale non-`'hi'` key and dispatches `'preferred-language-changed'`).

---

## Verification Commands
```bash
cd /home/bharatkumarkhati/projects/forge-your-future
npx tsc --noEmit
npm run build
```
