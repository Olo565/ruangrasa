# RuangRasa Seasonal Art Direction — V5

## Creative premise

**A room that remembers the season.** RuangRasa remains an emotional reflection product: every scene creates a place to pause, rather than a festival advertisement. The permanent visual voice is warm, observant, and quietly optimistic. Seasonal colour may lead the scene, while the shared finish keeps the experience recognizably RuangRasa.

## Shared visual grammar

- Keep a readable, low-noise area for copy; put the main landmark off that area.
- Establish distance in at least three planes: atmospheric sky, a softened middle distance, and a darker or higher-contrast near plane.
- Anchor built objects to the same ground plane. Use a cast shadow, base contact, threshold, or foreground overlap to show weight.
- Make light directional: a moon, lantern, window, firework, or dawn glow should affect nearby surfaces and silhouette edges.
- Use restrained material cues (fine grain, masonry seams, textile pattern, snow caps, foliage divisions) to distinguish wood, cloth, stone, snow, and light.
- Use a common illustration finish, not a common scene template. Reuse helpers for rendering details only; composition, camera, focal point, and environmental story belong to each celebration.
- Do not draw sacred calligraphy or culturally specific text unless its form and source have been verified. Current Islamic scenes use architecture and geometric pattern without simulated writing.

## Scene directions

| Theme | Place and story | Palette / light | Motion |
| --- | --- | --- | --- |
| Christmas | A cabin sits behind a continuous snowfield; roof snow, tree trunks, windows, and foreground snow establish scale and ground contact. | Midnight blue, pine, snow ivory, amber windows. Moon rim and warm window spill. | Sparse depth-layered snow and very slow window-light breathing. |
| New Year | A low city skyline grounds the scene while two fireworks open at different distances above it. | Ink blue, muted mauve, first-light amber, restrained rose. | Short firework pulse and a few drifting confetti ribbons. |
| Imlek | A covered lane frames a ceremonial gate; lanterns recede in scale toward the middle distance. | Lacquer red, oxblood, brass, warm dusk. | Lanterns sway slightly from their top attachment; light breathes. |
| Ramadan | A mosque courtyard uses a centered portal, repeated arcades, and a visible plinth; the crescent sits in open sky. | Deep teal, dusk violet, aged gold. | Two lantern pendulums and restrained star shimmer. |
| Idulfitri | An Indonesian home with a broad roof, veranda posts, lit windows, yard planting, and hanging woven ketupat. | Sage, teak, cream, sunrise gold. | Ketupat swings from a visible cord; light moves gently in windows. |
| Nyepi | A quiet Balinese temple silhouette rests before layered dark hills under a moonlit, low-contrast sky. | Slate, deep blue-green, stone, moon cream. | Near-static; stars breathe slowly, with no celebratory particles. |
| Waisak | A grounded temple pavilion and lotus foreground are framed by a broad halo of dawn light. | Jade, stone, lotus blush, soft gold. | Lotus and light move almost imperceptibly. |
| Iduladha | An open mosque courtyard reads through the central arch, repeated supports, and a long ground shadow. | Olive, sandstone, dark forest, warm dusk. | Very small light variation only. |
| Maulid | An elegant mosque frontage is overlaid by a low-contrast geometric field; no pseudo-calligraphy. | Blue-green, parchment, muted brass. | Fine stars and a soft halo. |
| Kartini | A Javanese pendopo sits in a garden; batik-inspired marks stay in the air/edge material, and small silhouettes imply education and agency. | Teak, garden green, woven cream, late-afternoon light. | Foliage is kept still or moves only in a slow breeze. |
| Heroes Day | Archival dusk, monument silhouette, grain, and a flag form a restrained remembrance scene. | Charcoal, archival red, parchment, muted flag white. | One small flag motion; no confetti or flashing. |
| Everyday and observances | Existing themes keep their own motif and subject; the same typography, texture restraint, page fade, and low-motion policy tie them to the system. | Per-theme values, anchored by forest, sage, cream and brass. | Only motion that supports that motif. |

## Composition by application context

- Landing: broad environmental shot, copy on the quiet side, scene edge blending into cream page canvas.
- Dashboard: medium-wide scene with a little more detail, but enough negative space for a clear headline.
- Authentication: short strip with legible copy and no action overlay.
- Curhat, journal, mood, music, help, settings: low context scene; preserve the functional content as the primary focus.
- Game selection and gameplay: short strip before the board; decorative SVG has no pointer events and never sits above controls.
- Small screens: keep the emotional focal point visible and preserve the copy's dark lower scrim. Crop environmental edges first, not the house, temple, lantern focal point, or logo.

## Motion direction

Motion describes a physical cause: snowfall descends, a suspended ornament swings around its cord, a firework has one short bloom, a light source breathes slowly. Avoid permanent full-scene bobbing, high-frequency blinking, and continuously moving large backgrounds. Pause art outside view, bound particle counts, keep decoration pointer-inert, and disable ambient motion under `prefers-reduced-motion`.

## Reference study (inspiration only; no reference assets copied)

- [DockHosting](https://dockhosting.dev/) — broad hero hierarchy and a clear relationship between illustrated/promo surfaces and content.
- [Awwwards](https://www.awwwards.com/) and [Dribbble](https://dribbble.com/) — a broad survey of editorial rhythm, hierarchy, transitions, and interface motion. Individual shots are inspiration, not asset licenses.
- [Behance: Oldetowne seasonal landscape series](https://www.behance.net/gallery/69861645/Oldetowne-Landscape-Architects) — small narrative moments, time-of-day planning, foreground framing, and deliberate copy-safe space.
- [Storyset](https://storyset.com/) — modular illustration and motion as a system; RuangRasa does not use its downloaded assets.
- [LottieFiles](https://lottiefiles.com/) and [Rive](https://rive.app/community/) — interaction should communicate state and remain bounded. No runtime is added for this implementation.
- [Spline](https://spline.design/) — spatial lighting and depth references; no 3D runtime is added.
- [makemepulse: Nomadic Tribe](https://www.makemepulse.com/case-study/nomadic-tribe) — its case study describes narrative chapters, texture craft, and animation techniques composed as a remembered world. RuangRasa uses a lighter SVG/CSS approach appropriate to the existing stack.

These pages were reviewed as design references, not copied. Some reference websites are portfolio galleries; a screenshot or demo does not grant a right to reuse the artwork. This implementation uses original inline SVG/CSS and no downloaded third-party art assets.

## Review checklist

- [ ] Scene has a distinct silhouette and camera, not just a changed palette.
- [ ] Building touches the ground; shadow and perspective agree.
- [ ] Text has a quiet backdrop and does not cover the focal subject.
- [ ] At 320–430 px, a deliberate crop keeps the scene's main story understandable.
- [ ] Decorative motion is causally plausible, pauseable, and reduced-motion safe.
- [ ] Logo mark and proportions remain untouched.
- [ ] Every scene has a no-JavaScript fallback through the shared host.
