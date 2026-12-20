# Immersive, scrollable 3D websites — research notes

Collected while planning the DineGrid portfolio redesign: what makes premium,
scroll-driven 3D sites feel good, what makes them slow or annoying, and how the
findings were applied to this site. The build stays zero-dependency and offline.

## 1. What the best sites have in common

### Story first, 3D second
Award-listed WebGL and scroll sites (Awwwards WebGL and scroll-3D collections,
Save.design's WebGL section, UtSubo's Three.js round-up) use 3D to carry a
single idea: a product turning in the hand, a machine coming apart, a world the
visitor travels through. The scene illustrates a message the copy already
makes. When the 3D is only decoration it stops being memorable and starts
costing load time for nothing.

### One scroll position drives everything
Modern scroll-driven sites do not hijack the scrollbar or run separate
timelines. The page scrolls natively; JavaScript reads one normalised progress
value and maps it to camera position, transforms, copy and colour. Because
every system follows the same value, scrolling backwards is as stable as
scrolling forwards, deep links and refresh positions still work, and the
browser's own scrolling, keyboard paging and scrollbar remain intact.

### Pinned scenes with beats
The recurring pattern is a tall section (`300–500vh`) with a `position: sticky`
stage. As the visitor scrolls through the section's height, the scene stays
still on screen while its state changes in clear beats. Scrollytelling
breakdowns and CSS/JS scroll-animation tutorials describe the same structure:
a short setup, one transformation, one payoff, then release.

### Six patterns worth stealing
From a survey of 3D scroll sites:

1. **Hero reveal** — a live object or atmosphere in the first viewport.
2. **Product turntable** — the camera orbits while the user scrolls.
3. **Exploded view** — layers separate to explain what something is made of.
4. **Camera fly-through** — the viewpoint moves through a space.
5. **Pinned scrollytelling** — copy beats change next to a fixed scene.
6. **Multi-scene journey** — distinct chapters, each with its own moment.

A portfolio does not need all six. One strong centrepiece built from a few of
them beats six shallow effects.

### Interaction on top of the scroll
Pointer-reactive lighting, drag-to-spin objects and live configurators (colour
swatches that re-skin a product in real time) turn a passive animation into
something a visitor can play with. The scroll tells the story; interaction lets
the visitor own it.

## 2. Engineering guardrails

- **One active scene at a time.** Only render what is on screen. Pause request
  animation frames when a scene leaves the viewport or the tab is hidden
  (IntersectionObserver + `visibilitychange`).
- **Cap the pixels.** Render at a fraction of device pixel ratio and cap the
  canvas height, then let CSS upscale. A smooth gradient or raymarched image
  does not need native Retina resolution. Step resolution down automatically
  if frame time stays high.
- **Progressive enhancement.** HTML carries the content. The canvas is an
  enhancement layered over a readable, styled fallback, never a replacement for
  the markup. If the context or shader fails, the page still tells the story.
- **Respect `prefers-reduced-motion`.** Stop idle loops, render static frames,
  and let user-driven scroll still update the still image. Disable the hero
  entrance and letter animations.
- **Handle context loss.** A lost WebGL context should fade back to the static
  fallback instead of leaving a dead rectangle.
- **Budget the shaders.** A raymarched fragment shader costs real GPU time.
  Keep step counts, shadow samples and ambient-occlusion taps modest, early-out
  on bounding volumes, and test on the actual machine.

The behind-the-scenes write-up of Shopify's Spring '26 edition (Codrops, 2026)
makes the same points at production scale: tier devices, clamp DPR, render only
the active scene, keep meaning in the DOM, and recover from context loss.

## 3. Anti-patterns to avoid

- **Scroll hijacking** — overriding wheel/touch speed or snapping the
  scrollbar. Visitors lose control and feel motion-sick.
- **Baking content into the canvas** — text, menus and calls to action that
  only exist as pixels. Not selectable, not crawlable, invisible to screen
  readers.
- **Uncapped DPR** — a full-screen shader at 3× on a phone thermal-throttles
  within seconds.
- **Stacked effects** — parallax, tilt, cursor trails, scroll-jacking and
  multiple WebGL canvases all at once. The result reads as a demo reel.
- **Ignoring reduced motion and fallbacks** — motion is not a neutral default,
  and WebGL is not guaranteed.
- **Mystery-meat UI** — 3D controls with no labels, no keyboard path and no
  hint that the object can be dragged.

## 4. How each finding was applied here

| Finding | Implementation |
| --- | --- |
| One scroll progress, no hijacking | `js/app.js` maps `scrollY` to hero choreography; `js/lab.js` maps the section's progress `0..1` to camera keyframe tracks. Native scrolling throughout. |
| Pinned beats | `#lab` is `440svh` with a sticky `.lab-pin` and four copy beats: Real-time 3D → Exploded view → Your glaze → Signature. |
| Hero reveal + living atmosphere | `js/atmosphere.js` renders a domain-warped fbm "liquid light" field behind the hero (`#atmo`). It tweens palette on site change, brightens with scroll energy and follows the pointer. The original CSS wash/halo remain as the fallback. |
| Turntable + exploded view + live configurator | `js/lab.js` uses raw WebGL (no Three.js) and one fragment shader to raymarch a glazed cup, saucer, coffee disc with heart latte art, five orbiting beans and screen-space steam. The cup's outside carries a photographic coffee wrap (UV-mapped from local artwork, mirrored at the seam, blended into the selected glaze). Scroll orbits the camera, lifts the coffee disc and drops the saucer/beans, then reassembles. Drag (or ←/→ keys) spins the cup; three glaze swatches (Amber, Matcha, Rose) re-skin the ceramic live. |
| Meaning stays in HTML | Step copy, plan details, FAQ and calls to action are semantic markup. The canvas is `aria-hidden`; steps are real headings and paragraphs; the draggable region is a labelled, focusable group. |
| Cap the pixels, render only what's visible | Lab renders at ~0.64× DPR (1.5 max), capped at 960 px wide, with adaptive downscaling if average frame time exceeds 30 ms. Atmosphere renders at 0.62× (0.72× on small screens). Both pause off-screen via IntersectionObserver and on tab hide. |
| Progressive enhancement | No WebGL or a lost context: the lab falls back to an inline SVG cup with a "Static preview" badge while the scroll beats keep working; the hero falls back to the CSS wash. Verified with WebGL disabled. |
| Reduced motion | A single still frame is drawn per scroll position; no idle rAF loop, no steam animation; hero letter animation, reveals, ticker and tilt are disabled. Verified with an emulated `prefers-reduced-motion: reduce`. |
| Playful micro-interactions with restraint | Plans get a mouse-only 3D tilt with soft glare; the Signature card gets a dark studio treatment that echoes the 3D Lab. Touch devices skip tilt. |
| Secondary polish | Top reading-progress hairline, dark header theme over the lab, scroll reveals, height-animated FAQ accordion, footer marquee ticker. |

## 5. Verification snapshot

- Lighthouse (local tab): Accessibility 100, Best Practices 100, SEO 100, no
  failing audits.
- 3D Lab measured ~61 fps at 846×734 @2× while visible and animating (canvas
  812×705).
- Layouts checked at 1440×900, 846×734, 390×844, 360×780 and 320×700 with no
  horizontal overflow and no console errors.
- Dialogs (enquiry with plan prefill, QR), accordion, glaze switcher, drag
  spin, keyboard nudge, reduced motion and no-WebGL fallback all exercised.

## 6. Sources consulted

- Save.design — WebGL & 3D elements: https://save.design/elements/webgl-3d
- UtSubo — Best Three.js websites 2026: https://utsubo.com/blog/best-threejs-websites-2026
- Dappasol — Award-winning websites guide: https://dappasol.com/guides/award-winning-websites/
- Dappasol — Immersive website examples: https://dappasol.com/guides/immersive-website-examples
- Scrollytelling.ai — Scrolling websites: https://scrollytelling.ai/scrolling-websites/
- Dappasol — Scrollytelling website examples: https://dappasol.com/guides/scrollytelling-website-examples
- Aetumi — 3D scroll website examples (patterns & anti-patterns): https://aetumi.app/news/3d-scroll-website-examples/
- Aetumi — 3D scroll animation websites: https://aetumi.app/news/3d-scroll-animation-websites
- Codrops — Engineering the web experience behind Shopify's Spring '26 edition: https://tympanus.net/codrops/2026/06/26/engineering-the-web-experience-behind-shopifys-spring-26-edition-everywhere/
- MKS Creatives — Three.js scroll 3D product reveal tutorial: https://mkscreatives.com/tutorials/threejs-scroll-3d-product-reveal
- SEO Reco — Aurum Summit immersive website case study: https://seoreco.com/en/blog/aurum-summit-immersive-website
- Studio Kalex — How scroll-driven 3D works: https://studiokalex.com/blog/3d-scroll-website-how-scroll-driven-3d-works
- Crosselastic — 3D website examples: https://crosselastic.com/notes/3d-website-examples
- Awwwards — WebGL and scroll-3D collections: https://www.awwwards.com/websites/webgl/ and https://www.awwwards.com/websites/scroll-3d/

*Web sources were reviewed for patterns and engineering consensus; wording
above is a synthesis, not a quote.*
