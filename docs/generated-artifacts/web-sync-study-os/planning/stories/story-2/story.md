# Story 2: Add Profile Account Deletion and Hide Pro Upgrade [Story-2 · unpublished]

**What:** Students can permanently delete their account from Profile with confirmation, experience clean English defaults, and no longer see unfinished Razorpay upgrade prompts.

**User journey:** 1. Student opens Profile. 2. Upgrade banners and Razorpay modal triggers are absent. 3. Student taps Delete Account, confirms in dialog, and is logged out cleanly.

**Screens:** Profile Screen, Delete Account Confirmation Dialog

**Design (Figma):** none — no Figma link provided

**Business rules:**
- Unlock Pro and Razorpay checkout banners are hidden from the Profile screen for now.
- Delete Account requires explicit confirmation before calling `DELETE /api/v1/auth/account`.
- Successful account deletion clears session credentials and redirects the student to the login screen.
- Default application language resolves to English (`'en'`) when no valid language preference is stored.

**Validation messages:**
- `Failed to delete account`

**Acceptance criteria:**
- Given a free-tier student opens Profile, When the page loads, Then Unlock Pro and Razorpay checkout banners are hidden.
- Given a student confirms Delete Account in the confirmation dialog, When the request succeeds, Then the account is deleted, local session state clears, and the student returns to login.
- Given no language preference exists in storage or user profile, When the app initializes, Then the active language defaults to English (`'en'`).

**Reference files (file-disjoint batch ownership):**
- Target (`forge-your-future`):
  - `src/pages/Profile.tsx` (hide Upgrade CTA / Razorpay modal trigger; add Delete Account button + `src/components/ui/alert-dialog.tsx` confirmation calling `apiService.auth.deleteAccount()` then `logout()`; verify `normalizePreferredLanguage` defaults `'en'`)
  - `src/lib/apiService.ts` (add `auth.deleteAccount: () => api.delete('/auth/account')`)
  - `src/contexts/LanguageContext.tsx` (verify default `'en'` initialization and storage sync)
- Mobile parity reference (`client-app-v2`):
  - `app/(auth)/(tabs)/profile.tsx` (`handleDeleteAccount` calling `apiService.auth.deleteAccount()` + `logout()`)

**Depends on:** —  
**Sub-tasks:** [frontend.md](frontend.md) · [qa.md](qa.md)  
**Grooming:** not-groomed (last synced never)
