# QA Spec — Story 2: Add Profile Account Deletion and Hide Pro Upgrade

## Acceptance Checks
- **AC-WS002-01:** Open `/app/profile` as a free-tier user: confirm `Go Pro` / `Upgrade - Rs 149/mo` card and Razorpay checkout modal never appear.
- **AC-WS002-02:** Click `Delete Account` on `/app/profile`: confirm `AlertDialog` opens; cancelling leaves account intact; confirming invokes `DELETE /api/v1/auth/account`, clears `token` / `preferredLanguage` / `study_os_context` from `localStorage`, and navigates to `/app/login`. Also verify API failure displays `Failed to delete account` without logging out.
- **AC-WS002-03:** Clear `localStorage.preferredLanguage` and load app / load profile without `preferredLanguage`: verify active language is `'en'`. Toggle to `'hi'`, then logout/delete account, and verify language resets immediately to `'en'`.

## Regression Checks
- Verify `npx tsc --noEmit` and `npm run build` exit `0`.
- Verify Profile edit save and `EN` / `हिं` language switcher still persist via `apiService.auth.updateProfile`.
