# Molife UI guide

Open for UI changes only, along with the relevant feature guide.

## Existing design system

- Source of truth: `src/app/globals.css`. Use existing CSS/Tailwind classes (`card`, `bg-bg`, `bg-card`, `text-ink`, `muted`, `border-line`, `accent-btn`, `accent-toggle`, `text-income`, `text-danger`). Do not duplicate palette or change global styles for one component.
- Accent: project lime green (currently #c6f54d in CSS). Use semantic income/danger/warning colors, not arbitrary colors. Card radius token is 14px; control token is 8px; follow neighboring component styles rather than forcing identical radii.
- App shell: `.phone-shell` max width 430px, 100dvh; `.app-scroll` is the scrolling area. Test narrow (~320–390px) mobile widths and light/dark. Admin is separate, desktop-first; preserve side navigation and content workspace rather than applying phone-shell styles. See [ADMIN](ADMIN.md).
- Typeface: Vazirmatn local font in `src/app/layout.tsx`; inherit app font in chart axes, tooltips and controls.
- RTL/LTR: `src/component/providers.tsx` sets direction/theme via `useApp()`. Use logical start/end margin, padding, alignment and direction-aware icons. Avoid clipping long Persian amounts; keep number and unit in the correct order.

## Reuse first

| Pattern | Source |
| --- | --- |
| Headers, actions, back/profile/eye buttons | `src/component/page-header.tsx`, `src/component/action-icons.tsx`, `src/component/back-button.tsx`, `src/component/profile-button.tsx`, `src/component/privacy-toggle.tsx` |
| Form fields and selection | `src/component/field.tsx`, `src/component/jalali-date-field.tsx`, `src/component/option-picker.tsx`, `src/component/period-picker.tsx` |
| Bottom sheets and scrolling | Copy nearest feature drawer; e.g. `src/component/markets/market-detail-drawer.tsx`, `src/component/stats/report-sheet.tsx`; reuse `src/utils/use-lock-app-scroll.ts` |
| Loading/error state | `src/component/skeleton.tsx`, `src/component/snackbar.tsx`; skeleton layout should match loaded rows. Admin uses `src/component/admin/admin-loading.tsx`. |
| Images and icons | `src/component/app-image.tsx`, `src/component/asset-icon.tsx`, Lucide, `public/brands`, `public/icons`; media helpers in `src/utils/media.ts` |

## Rules for new UI

- Prefer existing cards, bottom drawers and icon-only header controls; buttons must be accessible with meaningful labels, keyboard focus, pressed/expanded state and adequate touch area.
- Match button height/radius and spacing to neighboring controls. Keep short badges on one line unless narrow screens require wrapping; avoid decorative filler and needless headings.
- Localize using existing locale dictionaries in `src/utils/i18n/fa.ts` and `src/utils/i18n/en.ts` (public facade `src/utils/i18n.ts`) and type `src/model/i18n.ts`; respect `fa` and `en`.
- Amount helpers: `src/utils/format.ts`; use grouped input and parse helpers instead of rewriting digit normalization. Toman, USD, percent and quantity use their respective formatters. Dates: `src/utils/jalali.ts`.
- Respect the shared eye state `hideBalances` from `useApp()`. Mask amounts, percentages where revealing, chart axes/tooltips and summaries where the feature currently honors privacy. Never show a masked value in a hidden tooltip or accessible label.
- Snackbar feedback uses `src/component/snackbar.tsx`: warn = `--color-warning-500: #FEB101`, err = `--color-danger-500: #ED4749`, ok = `--color-tertiary-500: #24B57C`. Keep these tokens in `@theme` in `src/app/globals.css` so they are emitted; unused `:root` variables can be stripped and leave success/warn snackbars transparent. Do not change semantic chart/badge colors just to change snackbars.
- Empty/error/loading states must differ; never display fake zero for missing data. Preserve existing functionality (save, alerts, callbacks) when changing visual layout.

Check the closest component test and narrow/mobile layout. For shared formatting, run `npm test -- src/utils/format.test.ts src/utils/market-axis-label.test.ts`.
