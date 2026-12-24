---
name: ruangrasa-game-studio
description: Build or improve RuangRasa mini-games, gameplay, progression, controls, animation, audio, lifecycle, responsive behavior, and performance within the existing application architecture.
metadata:
  short-description: RuangRasa mini-game development
---

# RuangRasa Game Studio

Use this skill for mini-game features and game-specific fixes in the existing RuangRasa Laravel application. Treat the repository as the source of truth; never assume the game engine, rendering model, input library, or asset pipeline.

## Workflow

1. Inspect the relevant routes, Blade or frontend entrypoints, game modules, assets, and package manifests. Read only files needed for the requested feature; never read `.env` or expose secrets.
2. Identify the currently used game technology and its version from code and manifests. Follow existing conventions and installed libraries. Do not introduce Phaser or another framework unless the user asks and the integration is justified.
3. Trace the full feature path: Laravel route/view/data boundary, game initialization and teardown, input, state/progression, rendering/audio, and mobile/responsive behavior. Keep game state and persistence consistent with the current application design.
4. Implement the smallest complete change that satisfies the request. Preserve existing routes, modes, scoring, saves, accessibility, and user-facing features. Do not make production database changes.
5. Verify the changed behavior using the repository's available checks and report what was and was not verified. Avoid unrelated refactors.

## Game quality

- Keep lifecycle ownership explicit: initialize once, stop timers/listeners/animation loops on teardown, and avoid duplicate handlers after navigation or restart.
- Make controls discoverable and usable with the input methods supported by the existing game. Handle keyboard focus, touch targets, pointer cancellation, and resize without breaking gameplay.
- Keep progression deterministic and explainable. Preserve existing save formats and scoring rules unless the request explicitly changes them; migrate data only when the task requires it and never against production.
- Use animation and audio to reinforce state changes. Respect mute settings, browser autoplay constraints, reduced-motion preferences where relevant, and avoid introducing unlicensed assets.
- Optimize based on observed bottlenecks: avoid per-frame DOM work, unbounded object creation, retained listeners, and unnecessary asset reloads. Preserve visual quality and gameplay correctness.

If the repository confirms Phaser 4 is used, consult the relevant installed Phaser 4 skills for the specific APIs before editing. Do not apply Phaser guidance to a different engine.
