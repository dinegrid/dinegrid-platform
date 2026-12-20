# DineGrid — Café portfolio

Extract the full folder first. On macOS, double-click Start-Mac.command or open Terminal in the extracted folder and run

    python3 start.py

On Windows run `py start.py`. Requires Python 3.8 or later. The launcher serves only this folder on your local machine, opens http://127.0.0.1:8000/ and picks a free port if needed. Press Control-C to stop. No npm install or build step. Any static server will also work. Opening index.html directly can block modules.

## Explore the work

Scroll down, swipe horizontally on a phone, click a name, or use the left and right arrow keys. Click a phone to open the live project. On wide screens use the QR button beside Visit website to open the demo on a second device.

| Website | Plan | Public URL |
| --- | --- | --- |
| Starter | Starter | https://starter.dinegrid.site/ |
| Growth | Growth | https://growth.dinegrid.site/ |
| Reserve | Growth | https://growth2.dinegrid.site/ |

All three websites demonstrate The Brew Corner. Reserve is a display name based on the third site's Reserve branding. Premium has no linked project yet; it is available for enquiry.

The portfolio runs offline with local fonts, QR codes, food art and snapshots. The live sites need internet. The phone screens are captured previews of the public mobile pages using their delivered code and public data. Fonts, displayed hours and content can differ on the live sites. Replace images if the demos change.

## Plans & pricing

The plans section mirrors the DineGrid Plans & Pricing sheet. Prices are in INR:

| Plan | Monthly | Yearly | Effective / mo | Annual saving |
| --- | --- | --- | --- | --- |
| Starter | ₹899 / mo | ₹2,999 / yr | ₹250 / mo | ₹7,789 (72%) |
| Growth (Most popular) | ₹1,499 / mo | ₹5,999 / yr | ₹500 / mo | ₹11,989 (67%) |
| Premium | ₹1,999 / mo | ₹8,999 / yr | ₹750 / mo | ₹14,989 (62%) |

A Monthly / Yearly toggle updates every card (yearly is the default). Below the cards, the full capability matrix compares all 24 features across five groups, with the Growth column highlighted and sticky capability names on narrow screens. Starter and Growth link to their live Brew Corner demos; Premium links up to the 3D Lab.

## The Premium 3D Lab

Between the work carousel and the plans sits the **3D Lab** — a live, raymarched coffee cup rendered in real time with raw WebGL (no Three.js, no model files, no video). A normalised scroll progress drives four pinned beats:

1. **Real-time 3D** — the cup turns on its saucer with rising steam.
2. **Exploded view** — the coffee disc lifts out, the saucer and beans drop away, then everything reassembles.
3. **Your glaze** — Amber, Matcha and Rose swatches re-skin the ceramic live, with every reflection following.
4. **Premium** — hero angle and a call to action that opens the enquiry dialog pre-filled with "Premium".

Visitors can drag (or press ←/→ when the lab has focus) to spin the cup. The outside of the cup carries a photographic wrap of the iced-coffee artwork — UV-mapped around the ceramic and blended into whichever glaze is selected, with the rim, base and handle kept in solid glaze. The hero also has a subtle "liquid light" WebGL atmosphere that morphs palette for each featured site and follows the pointer.

**Fallbacks and accessibility**

- No WebGL or a lost context: the lab shows an inline SVG cup with a "Static preview" badge and the scroll beats keep working; the hero falls back to the original CSS colour wash.
- `prefers-reduced-motion: reduce`: one still frame is drawn per scroll position, with idle animation, steam, reveals, letter animation, card tilt and the ticker switched off.
- The canvas is decorative (`aria-hidden`); all meaning lives in the headings, paragraphs and buttons. Rendering pauses when the section is off-screen or the tab is hidden, resolution is capped and automatically stepped down if frames run slow.

The research behind the design is in [docs/3D-EXPERIENCE-RESEARCH.md](docs/3D-EXPERIENCE-RESEARCH.md).

## Editing

- js/content.js holds the three websites, colours, plans, pricing, the full feature comparison and the 3D Lab copy (glaze names/colours and the four steps).
- js/app.js glues the page together: scroll position, gestures, site links, the kinetic headline, plan cards and billing toggle, comparison table, header themes, scroll reveals, progress bar and FAQ accordion.
- js/gl.js is a tiny WebGL helper (context, program, uniforms, fullscreen triangle). js/atmosphere.js is the hero shader. js/lab.js is the raymarched 3D Lab: scene, lighting, scroll camera tracks, drag/keyboard spin, glaze blending, adaptive resolution and fallbacks. js/motion.js has reveals, progress, plan tilt and the accordion.
- js/contact.js manages the email draft and clipboard fallback. The email is also in index.html.
- css/base.css sets the fonts, navigation, header themes, progress bar and reveal utilities. css/showcase.css styles the hero, atmosphere canvas, title animation and phone. css/lab.css styles the 3D Lab. css/details.css covers plans (pricing, billing toggle, tilt and the dark Premium card), the comparison table, FAQ, footer ticker and dialogs.
- assets/tasting.png is a transparent sheet of original café artwork. assets/coffee-wrap.jpg is a crop of its iced-coffee photo, used as the photographic texture wrapped onto the 3D cup. The local DM Sans and Bricolage Grotesque licenses are included.
- The public website code runs only at its destination. No external scripts or remote fonts are loaded by the portfolio.

Before publishing, confirm plan details and hello@dinegrid.site. The enquiry form opens an email draft for the visitor to send. It does not store submissions. For static hosting, publish index.html and the assets, css, js and docs folders together.
