# Profile / settings / auth / PWA / notifications

| Task | Read first |
| --- | --- |
| Profile fields, goal, layout | `src/component/profile/profile-view.tsx`, `src/utils/profile.ts`, `src/app/api/profile/route.ts` |
| Locale, theme, eye | `src/component/providers.tsx`, `src/utils/privacy.ts`, `src/utils/i18n.ts`; [UI_GUIDE](UI_GUIDE.md) |
| Update web / PWA | `src/utils/update-web.ts`, `src/component/register-sw.tsx`, `public/sw.js`, `src/app/manifest.ts`, `next.config.ts` |
| Offline mode / device data / pending transactions | [OFFLINE](OFFLINE.md) |
| Login/register/logout/session | `src/component/auth/login-view.tsx`, `src/component/auth/register-view.tsx`, `src/app/api/auth`, `src/server/session.ts`, `src/server/session-cookie.ts`, `src/server/require-user.ts`, `src/proxy.ts` |
| Admin user management / password reset / last activity | [ADMIN](ADMIN.md); `src/server/admin/users.ts`, `src/server/require-user.ts` |
| Push settings / price alert symbol | `src/component/profile/push-settings.tsx`, `src/component/markets/market-detail-actions.tsx`, `src/utils/web-push-client.ts`, `src/app/api/notifications/alerts/route.ts`, `src/app/api/notifications/subscription/route.ts` |
| Reminder delivery / price checks | `src/server/notifications.ts`, `src/utils/notification-rules.ts`, `src/server/push-config.ts`, `src/app/api/cron/notifications/route.ts`, [push setup](../push-notifications-setup.md) |

- Goal shares data across profile/home/assets. Reuse profile query and existing invalidation. Do not create a second storage mechanism for it.
- Reuse locale/theme/privacy context. Profile name/last name and job/age are paired rows; existing update and logout controls preserve their actions. Update web should refresh existing Service Worker/cache through the shared helper; no destructive clearing of unrelated saved data.
- Current auth is email/password (bcrypt) with a separate demo flow; SMS/email OTP delivery is not implemented. `requireUser` verifies the live DB identity, disabled status and sessionVersion, not only the cookie or proxy. Admin role is DB-authoritative; password reset/suspension invalidates existing online sessions.
- Never expose credentials, session secrets, VAPID private keys or DB URLs. Do not read env files for layout tasks. Keep authentication, authorization, endpoint validation and existing cron protection.
- Price alerts use catalog market IDs and valid positive target prices; stale quotes must not trigger. Loan reminders use Tehran/Jalali due date rules (3 days before and due day); preserve delivery deduplication and existing notification preference.
- Test relevant UI and mocked notifications, not a real push or live financial write without explicit authorization.

Tests: `src/utils/profile.test.ts`, `src/utils/notification-rules.test.ts`, `src/proxy.test.ts`, `src/server/require-user.test.ts`, `src/component/markets/market-add-drawer.test.tsx`.
