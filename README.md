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

All three websites demonstrate The Brew Corner. Reserve is a display name based on the third site's Reserve branding. Signature has a live showcase at signature.dinegrid.site.

The portfolio runs offline with local fonts, QR codes, food art and snapshots. The live sites need internet. The phone screens are captured previews of the public mobile pages using their delivered code and public data. Fonts, displayed hours and content can differ on the live sites. Replace images if the demos change.

## Plans & pricing

The plans section mirrors the DineGrid Plans & Pricing sheet. Prices are in INR:

| Plan | Monthly | Yearly | Effective / mo | Annual saving |
| --- | --- | --- | --- | --- |
| Starter | ₹899 / mo | ₹2,999 / yr | ₹250 / mo | ₹7,789 (72%) |
| Growth (Most popular) | ₹1,499 / mo | ₹5,999 / yr | ₹500 / mo | ₹11,989 (67%) |
| Signature | ₹1,999 / mo | ₹8,999 / yr | ₹750 / mo | ₹14,989 (62%) |

A Monthly / Yearly toggle updates every card (yearly is the default). Below the cards, the full capability matrix compares all 17 features across five groups, with the Growth column highlighted and sticky capability names on narrow screens. Starter and Growth link to their live Brew Corner demos; Signature links to its live showcase.

## Editing

- js/content.js holds the three websites, colours, plans, pricing and the full feature comparison.
- js/app.js glues the page together: scroll position, gestures, site links, the kinetic headline, plan cards and billing toggle, comparison table, header themes, scroll reveals, progress bar and FAQ accordion.
- js/gl.js is a tiny WebGL helper (context, program, uniforms, fullscreen triangle). js/atmosphere.js is the hero shader. js/motion.js has reveals, progress, plan tilt and the accordion.
- js/contact.js manages the email draft and clipboard fallback. The email is also in index.html.
- css/base.css sets the fonts, navigation, header themes, progress bar and reveal utilities. css/showcase.css styles the hero, atmosphere canvas, title animation and phone. css/details.css covers plans (pricing, billing toggle, tilt and the dark Signature card), the comparison table, FAQ, footer ticker and dialogs.
- assets/tasting.png is a transparent sheet of original café artwork. The local DM Sans and Bricolage Grotesque licenses are included.
- The public website code runs only at its destination. No external scripts or remote fonts are loaded by the portfolio.

Before publishing, confirm plan details and hello@dinegrid.site. The enquiry form opens an email draft for the visitor to send. It does not store submissions. For static hosting, publish index.html and the assets, css, js and docs folders together.
