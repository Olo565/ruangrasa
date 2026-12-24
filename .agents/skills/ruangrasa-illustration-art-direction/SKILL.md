---
name: ruangrasa-illustration-art-direction
description: Direct original illustrations, visual storytelling, and lightweight interactive motion for RuangRasa Seasonal Experience while preserving the established brand and application stack.
metadata:
  short-description: RuangRasa illustration art direction
---

# RuangRasa Illustration Art Direction

Use this skill when creating or refining seasonal illustrations, environmental scenes, decorative brand motifs, or motion-led visual moments for the existing RuangRasa application. Treat the work as a designed visual world, not a collection of holiday symbols.

## Start from the existing product

Before drawing or selecting assets, inspect the current seasonal renderer, theme definitions, Blade layout, logo component, CSS tokens, existing assets, and how the scene is cropped on real pages. Reuse the established Laravel, Blade, vanilla JavaScript, CSS, and Bootstrap stack where it fits. Do not read `.env`, replace working application behavior, or add a framework or dependency for decoration alone.

Write a compact art-direction brief before implementation:

- **Feeling:** the emotional quality the scene should leave with a RuangRasa user.
- **Story beat:** what appears to be happening in this moment, even without explanatory copy.
- **Focal subject:** one clear subject or visual event that carries the scene.
- **World cues:** place, time, weather, materials, light source, and culturally specific details.
- **Composition:** where the focal subject, quiet text area, horizon, and transition into page content sit at desktop and mobile crops.
- **Brand relationship:** how RuangRasa's forest, sage, warm cream, typography, and original logo remain recognizable while seasonal accents enter.

Give each celebration its own silhouette, setting, lighting, material language, and visual rhythm. Do not recolor one shared scene and call it a new art direction. Match the intensity to the page: a distinctive environment on landing/dashboard, and quieter contextual treatments around reflection, conversation, music, account pages, and gameplay.

## Build depth and visual storytelling

Compose the scene as coordinated planes with a clear focal hierarchy:

1. **Background:** establish time, weather, distance, and large-scale atmosphere. Use restrained gradients, haze, sky detail, or distant silhouettes to set place without competing with the content.
2. **Middle ground:** carry the story through a readable landmark, architecture, landscape, or character action. Use overlap, scale changes, and perspective to show spatial relationships.
3. **Foreground:** frame or anchor the view with selected forms, ground, foliage, objects, or environmental details. Keep the text and primary controls in a deliberate safe area.

Choose a consistent perspective and light direction before adding detail. Establish a key light and use cast shadows, contact shadows, occlusion, reflected light, and atmospheric contrast to seat objects in the scene. Objects farther away should generally lose contrast and detail. Vary edge quality, shape, line weight, material, and scale deliberately; avoid making every object equally sharp or equally prominent.

Avoid beginner-looking geometric SVG scenes made from a few triangles, circles, and rectangles. A vector style can still feel crafted: build silhouettes from purposeful, varied contours; use layered forms, considered overlap, material-specific marks, subtle surface texture, nuanced shadow shapes, and local details that reinforce the story. Do not add detail everywhere. Concentrate it around the focal subject and let quieter areas support typography and navigation.

Create a small visual-style specification for each theme before assembling multiple assets: palette roles, line or edge treatment, texture density, shadow softness, perspective, light direction, and motif rules. Review the combined scene at its actual display size; fine details that disappear at phone size should not carry essential meaning.

## Find and use visual assets responsibly

Prefer project-owned assets or original work when they can meet the brief. Use design galleries as references for composition, craft, hierarchy, and interaction; do not copy a portfolio image, illustration, layout, character, or animation into RuangRasa.

Before using a third-party asset, inspect the license for that exact asset and confirm commercial use, modification, attribution, embedding, redistribution, and any account or export conditions. A gallery listing or “free download” label alone is not proof of permission. If the rights are unclear or the license does not cover the intended use, choose another asset or create an original alternative.

Keep an asset note with the source URL, creator, asset title, license and required attribution, allowed modifications, retrieval date, and the file's destination. Preserve required attribution in the appropriate project location. Do not remove embedded credits or repackage an asset in a way the license forbids. Apply the same checks to fonts, textures, sound-linked animation files, and exported Lottie or SVG assets.

Use the requested references for distinct purposes:

- [Awwwards](https://www.awwwards.com/): inspect complete page composition, transitions between sections, and how interaction supports the visual concept.
- [Behance](https://www.behance.net/): study environment illustration, visual narrative, art direction, and project consistency; for example, [Everyday Moments — Visual Storytelling](https://www.behance.net/gallery/215005861/Visual-storytelling-environment-design) builds atmosphere through environments. Individual project images remain copyrighted unless their author grants rights.
- [Dribbble](https://dribbble.com/): use shots to compare visual approaches and micro-interaction ideas, then verify the idea in a full page and at real responsive sizes.
- [Storyset](https://storyset.com/): inspect layered and customizable illustration approaches; check the current terms and attribution rules for each selected download.
- [LottieFiles](https://lottiefiles.com/): inspect motion pacing, editable assets, format, runtime requirements, and the license of the exact animation. Prefer the lightest format and existing project capabilities that meet the need.
- [Nomadic Tribe by makemepulse](https://www.makemepulse.com/case-study/nomadic-tribe): study how a consistent visual world, environmental animation, and narrative transitions can work together. Treat its artwork, story, and implementation as reference only; do not reproduce them.

## Design motion as part of the scene

Give every motion a cause or purpose: reveal a focal detail, suggest weather or breath, respond to a touch, acknowledge an action, or transition between seasonal states. Keep a still composition legible and emotionally complete; animation should enrich it rather than repair a weak illustration.

- Define a short motion plan with trigger, element, direction, duration, easing, repeat behavior, and stop condition before implementation.
- Use one restrained ambient loop as the scene's main movement, with only a few secondary details. Avoid moving every decorative layer at once.
- Use transform and opacity for ambient movement where practical. Avoid continuous layout changes, large blur/filter regions, excessive particles, and many independently animated DOM or SVG nodes.
- Start motion only when the scene is visible; pause or stop it offscreen and release observers, listeners, timers, and animation handles when the page or component is removed.
- Make touch interaction optional and clear. Do not depend on hover, trap gestures, cover controls, or make a decorative interaction look like a required task.
- Respect `prefers-reduced-motion`. Remove nonessential movement and parallax, shorten or remove transitions, and retain a complete static scene with the same content and controls.

Do not add a motion library just to animate a handful of existing DOM/SVG elements. Add or use an animation runtime only when the actual asset or design requires it and the project already supports it or the user has approved the dependency.

## Adapt the composition to each screen

Do not merely scale down a desktop artboard. Recompose focal placement, text-safe space, crop, and detail density for narrow screens. Keep the focal subject visible at common phone widths, leave breathing room around headings and controls, and prevent the art from colliding with a fixed header, bottom navigation, game canvas, or player controls. Use CSS/SVG view boxes and responsive variants already supported by the project; create a mobile-specific composition when a crop cannot preserve the story.

Review at minimum a narrow phone, a typical phone, tablet, and wide desktop. Check portrait and landscape when the illustration occupies substantial viewport height. At every size, verify that text remains readable against the art, the logo retains its clear space, no important object is clipped, and no decorative layer causes horizontal overflow.

## Protect RuangRasa's identity

The original RuangRasa logo is permanent. Keep its base shape, proportions, spacing, and legibility unchanged. Seasonal ornaments may sit around it or use an existing ornament hook, but must not replace the mark, reshape its artwork, cover its negative space, or turn it into an event logo. Keep ornaments small enough that the brand is recognized first, and provide a clean fallback for the everyday theme.

Maintain the established calm, emotionally supportive character of RuangRasa. Seasonal motifs should feel welcoming and culturally considered. Do not use sacred or national symbols as generic decoration; verify their context, orientation, and treatment. Keep seasonal scenes additive to the product and remove their styling cleanly when the active theme ends.

## Review before handoff

Compare the scene against the brief and inspect it in the real page, not only in an isolated SVG preview. Check:

- a distinct story and focal point for the celebration;
- visible foreground, middle ground, and background with coherent perspective and lighting;
- purposeful texture, shadows, and material cues without clutter;
- copy, controls, gameplay, and logo remain unobstructed;
- motion feels natural, responds appropriately, pauses offscreen, and has a reduced-motion fallback;
- phone, tablet, and desktop crops preserve the subject and visual hierarchy;
- third-party assets have a verified license and recorded attribution requirements;
- no unnecessary package, framework, unrelated feature change, or copied reference artwork was introduced.

Report the visual decisions, files changed, asset/license sources, viewports and motion modes reviewed, and any remaining visual or performance limitation. Do not claim a visual or interaction check that was not actually performed.
