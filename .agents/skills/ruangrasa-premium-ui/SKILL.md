---
name: ruangrasa-premium-ui
description: Design or refine RuangRasa application interfaces with its sage green, dark forest, and warm cream identity, emphasizing polished responsive UX and accessibility.
metadata:
  short-description: RuangRasa premium interface design
---

# RuangRasa Premium UI

Use this skill for application UI and UX work across RuangRasa's existing Laravel pages and interactive features. Treat current components and styles as the baseline; establish the actual frontend stack from the repository before choosing implementation techniques.

## Design direction

- Anchor the interface in RuangRasa's sage green, dark forest, and warm cream identity. Use contrast and hierarchy deliberately; seasonal or feature-specific accents may complement, not erase, the core palette.
- Aim for a calm, crafted, professional experience. Use clear page hierarchy, consistent spacing, restrained surfaces and borders, and purposeful typography. Reuse existing fonts and tokens when suitable; do not add a font dependency without need.
- Design complete states: default, hover, focus, active, disabled, loading, empty, error, and success where applicable. Micro-interactions should clarify cause and effect, stay brief, and respect reduced-motion preferences.

## Workflow

1. Inspect the relevant Blade/components, styles, assets, and frontend build configuration to learn the real stack and existing design system. Do not read `.env`.
2. Trace the user task and neighboring flows before changing a component. Preserve existing functionality and route behavior; avoid replacing established UI wholesale without a request.
3. Implement responsive layouts from narrow screens through desktop using the project's conventions. Check long text, zoom, touch targets, keyboard navigation, and layouts that may overflow.
4. Maintain semantic HTML, visible focus, sufficient text/control contrast, labels and status announcements where needed. Do not communicate state through color alone.
5. Verify the changed screens and interaction states with available checks or browser tools when requested/available. Report meaningful limitations; do not claim unperformed validation.

Prefer design tokens and shared components where they already exist. Keep one-off styling local when that is clearer than expanding a shared abstraction. Do not add dependencies, remove legacy features, read or disclose `.env`, or make production database changes as part of UI work.
