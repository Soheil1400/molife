---
name: molife-ui
description: Change Molife app UI, cards, buttons, bottom sheets, skeletons, charts, labels, accessibility, RTL, theme and privacy. Use for screenshot-based fixes and design consistency.
---

# App UI

Read `docs/ai/UI_GUIDE.md`, then use `docs/ai/PROJECT_MAP.md` to locate the feature if needed.

For the desktop admin layout, loading, dialogs, or catalog tables, use the molife-admin skill and the admin section of UI_GUIDE. Do not apply phone-shell constraints to admin.

1. Locate the actual component and neighboring visual patterns by symbol search. Use existing CSS tokens, icons, formatters and drawer components.
2. Check narrow mobile layout, Persian/English direction, font inheritance and date/amount formatting. Preserve the eye toggle for all existing private values including chart tooltips. Match loading skeleton geometry to loaded content.
3. For copy changes use `src/utils/i18n/fa.ts` and `src/utils/i18n/en.ts` together. Keep the public `t` and `Dictionary` exports stable.
4. Keep event handlers, queries and user flows unchanged for cosmetic edits. Run the nearest component test and formatting tests if applicable. Visually check the changed state at narrow width when possible; state if visual checking was unavailable.

Do not read all views or redesign unrelated screens. Use only the applicable feature guide.
