// The third website is another Growth design. Its showcase name comes from
// the Reserve branding on its home screen. Signature has a live showcase at
// signature.dinegrid.site.
export const sites = [
  {
    id: "starter",
    name: "Starter",
    copy: "A tableside menu with QR ordering, guest Wi-Fi and feedback, all one tap away.",
    base: "#ffcb56",
    light: "#fff1c2",
    accent: "#ff6937",
    dark: "#32180a",
  },
  {
    id: "growth",
    name: "Growth",
    copy: "A full café website with a photo gallery, signature dishes and a direct path to ordering.",
    base: "#b0cf85",
    light: "#edf9ca",
    accent: "#efff58",
    dark: "#162d22",
  },
  {
    id: "growth2",
    name: "Reserve",
    copy: "The Growth plan in a darker palette, with a curated menu and live order tracking.",
    base: "#f4a2b9",
    light: "#ffe3eb",
    accent: "#ff625e",
    dark: "#431529",
  },
];

// Plans, pricing and the full comparison mirror the current DineGrid
// Plans & Feature Comparison sheet. Prices are in INR.
export const plans = [
  {
    id: "starter",
    name: "Starter",
    tint: "#fff1c2",
    for: "Independent cafés, coffee bars and kiosks replacing paper menus with fast, mobile-first QR ordering.",
    price: { monthly: 899, yearly: 2999, eff: 250, save: 7789, pct: 72 },
    features: [
      "QR & NFC table menu & cart",
      "Core categories, options & modifiers",
      "Instant order confirmation",
      "Incoming order ticket view",
      "Daily order totals",
    ],
    examples: [{ site: 0 }],
  },
  {
    id: "growth",
    name: "Growth",
    tint: "#edf9ca",
    badge: "Most popular",
    for: "Busy dine-in cafés and quick-service venues needing live kitchen tickets and table tracking.",
    price: { monthly: 1499, yearly: 5999, eff: 500, save: 11989, pct: 67 },
    features: [
      "Everything in Starter, plus",
      "Branded single storefront theme",
      "Live order status updates",
      "Full live KDS ticket board",
      "Table list & active order view",
      "/admin & /superadmin portals",
    ],
    examples: [{ site: 1 }, { site: 2 }],
  },
  {
    id: "signature",
    name: "Signature",
    badge: "3-Theme Studio",
    for: "Specialty cafés, roasteries and premium lounges seeking editorial aesthetics and interactive upsells.",
    price: { monthly: 1999, yearly: 8999, eff: 750, save: 14989, pct: 62 },
    features: [
      "Everything in Growth, plus",
      "Live 3-Theme Studio Switcher",
      "3D dish previews (lazy-loaded)",
      "“Match My Vibe” Barista Quiz",
      "Scarcity badges, Auto-86 & flash drops",
      "Table Floor Map & 1-click EOD CSV",
    ],
    examples: [
      { label: "Signature showcase", href: "https://signature.dinegrid.site/" },
    ],
  },
];

// Full capability matrix. null renders as "not included".
export const compare = [
  {
    group: "Storefront design & brand identity",
    rows: [
      ["Visual theme architecture", "Clean mobile-first menu layout", "Branded single storefront theme", "Live 3-Theme Studio Switcher (1-tap in /admin)"],
      ["Typography & visual polish", "Standard readable UI", "Modern café UI with custom branding", "Editorial serif/mono pairing & ambient motion"],
      ["3D dish / model viewer support", null, null, "Included (lazy-loaded interactive dish previews)"],
    ],
  },
  {
    group: "Guest ordering experience",
    rows: [
      ["QR / NFC table menu & cart", "Included", "Included", "Included"],
      ["Menu categories & item modifiers", "Core categories & options", "Full categories, add-ons & tags", "Full categories + Signature & Limited Batch filters"],
      ["Order confirmation & status tracking", "Instant order confirmation", "Live order status updates", "“Sent to Barista” celebration & live craft tracker"],
      ["“Match My Vibe” Barista Quiz", null, null, "Included (2-tap personalized recommendation)"],
    ],
  },
  {
    group: "Revenue, marketing & conversion",
    rows: [
      ["Stock availability controls", "Manual on/off availability", "Instant sold-out toggle", "Live scarcity badges (“Only 3 left”) & Auto-86"],
      ["Promo codes & Chef’s Flash Drop Strip", null, null, "Included (1-tap instant table discount bar)"],
      ["Smart Google Review Booster", null, null, "Included (post-order review prompt)"],
    ],
  },
  {
    group: "Operations, analytics & management",
    rows: [
      ["Live kitchen display system (KDS)", "Incoming order ticket view", "Full live KDS ticket board", "Theme-synced live KDS ticket board"],
      ["Table management", "Basic table list & QR links", "Table list & active order view", "Interactive Live Table Floor Map & QR/NFC rotation"],
      ["Analytics & end-of-day reporting", "Daily order totals", "Core sales & item summary", "Full analytics, feedback dashboard & 1-Click EOD CSV"],
    ],
  },
  {
    group: "Security & portal controls",
    rows: [
      ["Management portals", "/admin portal", "/admin & /superadmin portals", "/admin & /superadmin portals"],
      ["Authentication & MFA", "Standard password login", "Standard password login", "Optional opt-in TOTP MFA (QR + recovery codes)"],
      ["Password management", "Managed via support", "Managed via support", "Self-service password change with session revocation"],
      ["Bot protection & edge infrastructure", "Cloudflare Workers + D1", "Cloudflare Workers + D1", "Cloudflare Workers + D1 + Turnstile verification"],
    ],
  },
];
