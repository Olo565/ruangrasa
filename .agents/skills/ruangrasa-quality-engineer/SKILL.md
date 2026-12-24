---
name: ruangrasa-quality-engineer
description: Validate RuangRasa browser behavior, Playwright coverage, regressions, performance, memory lifecycle, console errors, and interactive flows in the existing Laravel application.
metadata:
  short-description: RuangRasa browser quality engineering
---

# RuangRasa Quality Engineer

Use this skill when asked to test, validate, debug, or audit RuangRasa application behavior. The project is an existing Laravel application; discover its actual browser stack, test commands, and Playwright setup before choosing tools.

## Workflow

1. Inspect the relevant application routes/views/scripts, existing tests, package/composer scripts, and browser configuration. Never read `.env`; do not expose credentials, cookies, or user data in logs or reports.
2. Define the user-visible flows and expected outcomes, including existing behavior that must not regress. Prefer existing test helpers, fixtures, and local/staging environments. Do not point tests at production or mutate production data.
3. Use Playwright when it is already configured or available for the task. Otherwise use the project's existing browser/test tooling; do not add a new testing stack without a concrete need.
4. Exercise primary and edge interactions: keyboard and pointer/touch paths, validation, loading/error/empty states, navigation, resize, and repeat entry/exit when relevant. Check console errors, failed network requests, and visible runtime failures.
5. For game or long-lived interactive flows, inspect teardown and repeatability: listeners, timers, animation loops, detached DOM references, and retained objects. Compare memory or performance over repeated interactions rather than relying on a single snapshot. Avoid stating a leak unless evidence supports it.
6. Run focused checks first, then broader regression checks when the change warrants them. Preserve test data and clean up only data created by the test in an isolated non-production environment.
7. Report commands and environments used, pass/fail outcomes, reproducible defects with steps, and checks not run. Separate observed facts from likely causes.

## Boundaries

- Do not delete existing tests or features to make checks pass. Fix the cause or report a pre-existing/environmental failure clearly.
- Never run destructive migrations, seeders, cleanup jobs, or database writes against production. Avoid schema changes during validation.
- Do not disable security checks, suppress console output, or weaken assertions merely to obtain a green run.
- Keep browser artifacts and reports free of secrets and personal data. Use synthetic or approved test data.
