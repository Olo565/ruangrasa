---
name: ruangrasa-seasonal-experience
description: Create or maintain RuangRasa seasonal decorations and interactive experiences integrated with its Laravel application, Jakarta calendar, and permanent brand identity.
metadata:
  short-description: RuangRasa seasonal experiences
---

# RuangRasa Seasonal Experience

Use this skill for seasonal themes, decorations, events, and interactions in the existing RuangRasa Laravel application. Seasonal presentation is temporary; RuangRasa's core identity and everyday usability remain present year-round.

## Workflow

1. Inspect relevant Laravel routes, controllers, views, frontend assets, configuration, and existing seasonal logic. Follow the established boundaries and conventions; do not read `.env`.
2. Determine where the active season is decided and rendered. Prefer the existing source of truth and avoid parallel date logic. Keep date calculation testable and separate from presentation.
3. Apply calendar rules using the `Asia/Jakarta` timezone explicitly. Define inclusive/exclusive boundaries clearly, handle year transitions, and ensure automatic changes work without requiring a visitor to clear browser state. Do not use the server's implicit timezone or the browser's local timezone as the business rule.
4. Make seasonal decoration additive and reversible. Preserve permanent navigation, branding, content, accessibility, and established features when a season starts or ends. Provide a sensible default state when no seasonal experience is active.
5. Implement interactions with clear feedback and keyboard/touch support. Keep motion lightweight, honor reduced-motion preferences, and avoid obstructing primary tasks or making seasonal content the only way to access information.
6. Verify date boundaries, active/inactive presentation, and relevant interactions with available project checks. Do not change production data or schema unless explicitly requested; never perform production database mutations.

## Brand and integration rules

- Keep recognizable RuangRasa identity visible in every seasonal state. Seasonal colors, motifs, copy, and motion may complement the brand but must not replace its core identity.
- Use Laravel's existing rendering and asset pipeline. Do not add a frontend framework or duplicate a feature already handled by an existing service, middleware, component, or configuration.
- Keep season selection deterministic for the same Jakarta date. If client-side behavior needs the active season, pass a server-derived value or use the project's existing contract rather than independently recomputing it.
- Avoid brittle date checks scattered through templates. Centralize rules using the project's established architecture and cover transition dates with tests where practical.
- Never read or disclose `.env`, remove existing features, or perform production database changes.
