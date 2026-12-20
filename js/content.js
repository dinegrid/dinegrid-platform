// The third website is another Growth design. Its showcase name comes from
// the Reserve branding on its home screen. Premium is available for enquiry
// and has no live URL yet.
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

// Plans, pricing and the full comparison mirror the DineGrid Plans & Pricing
// sheet. Prices are in INR.
export const plans = [
  {
    id: "starter",
    name: "Starter",
    tint: "#fff1c2",
    for: "For compact counter-service and takeaway cafés replacing paper menus.",
    price: { monthly: 899, yearly: 2999, eff: 250, save: 7789, pct: 72 },
    features: [
      "Zero-commission QR & NFC menu",
      "Item modifiers, add-ons & scoped cart",
      "Guest Wi-Fi card & moderated feedback",
      "Single-order live tracking",
      "Table QR & NFC export (PNG, SVG, PDF)",
    ],
    examples: [{ site: 0 }],
  },
  {
    id: "growth",
    name: "Growth",
    tint: "#edf9ca",
    badge: "Most popular",
    for: "For dine-in cafés, roasteries and busy bakeries.",
    price: { monthly: 1499, yearly: 5999, eff: 500, save: 11989, pct: 67 },
    features: [
      "Everything in Starter, plus",
      "Nocturne Espresso & Champagne Gold UI",
      "Smart upsell engine & live table concierge",
      "Running tab & split bill (÷2 to ÷12)",
      "3-lane commercial KDS & 1-tap thermal KOT",
      "Full analytics dashboard & admin controls",
    ],
    examples: [{ site: 1 }, { site: 2 }],
  },
  {
    id: "premium",
    name: "Premium",
    badge: "Real-time 3D",
    for: "For flagship cafés, lounges and multi-table hospitality.",
    price: { monthly: 1999, yearly: 8999, eff: 750, save: 14989, pct: 62 },
    features: [
      "Everything in Growth, plus",
      "Interactive 3D dish showcase (.glb viewer)",
      "Promo codes, combos & scheduled happy hour",
      "Custom domain & full white-label styling",
      "EOD export & dedicated white-glove setup",
    ],
    examples: [{ label: "Try the 3D Lab", href: "#lab" }],
  },
];

// Full capability matrix. null renders as "not included".
export const compare = [
  {
    group: "Customer experience",
    rows: [
      ["Zero-commission QR & NFC digital menu", "Included", "Included", "Included"],
      ["Item modifiers, add-ons & scoped cart", "Included", "Included", "Included"],
      ["Guest Wi-Fi card & moderated feedback", "Included", "Included", "Included"],
      ["Nocturne Espresso & Champagne Gold UI + Gravity fly-to-cart", null, "Included", "Included"],
      ["Personalized QR-scan welcome greeting", null, "Included", "Included"],
      ["Live order tracking (My orders)", "Single order", "Multi-round live tracker", "Multi-round live tracker"],
      ["Interactive 3D dish showcase (.glb viewer)", null, null, "Included"],
    ],
  },
  {
    group: "Revenue & table hospitality",
    rows: [
      ["Smart upsell & pairing engine (AOV booster)", null, "Included", "Included"],
      ["Live table concierge (water, cutlery, server, bill)", null, "Included", "Included"],
      ["Running table tab & split bill calculator (÷2 to ÷12)", null, "Included", "Included"],
      ["Promo codes, combos & scheduled happy hour", null, null, "Included"],
    ],
  },
  {
    group: "Kitchen & operations (/admin)",
    rows: [
      ["Order queue & status workflow", "Basic queue", "3-Lane Commercial KDS", "3-Lane Commercial KDS"],
      ["All-day prep counter (rush-hour batching bar)", null, "Included", "Included"],
      ["FIFO sorting & live MM:SS SLA urgency timers", null, "Included", "Included"],
      ["Optimistic 0ms bumping, 5s undo & item check-off", null, "Included", "Included"],
      ["Live table concierge alerts & audio chimes on KDS", null, "Included", "Included"],
      ["1-tap thermal KOT printing (58mm / 80mm)", null, "Included", "Included"],
      ["Instant out-of-stock control (Quick-86)", "Manual edit", "1-Tap Toggle Drawer", "1-Tap Toggle Drawer"],
    ],
  },
  {
    group: "Analytics, branding & security",
    rows: [
      ["Table QR & NFC export (PNG, SVG, print PDF)", "Included", "Included", "Included"],
      ["Executive analytics (revenue, peak hours, AOV)", "Basic overview", "Full Dashboard", "Full Dashboard + EOD Export"],
      ["Admin feature controls (server-enforced switches)", null, "Included", "Included"],
      ["Custom brand domain & full white-label styling", null, null, "Included"],
      ["Enterprise security (TOTP MFA, audit logs, anti-spam)", "Included", "Included", "Included"],
    ],
  },
  {
    group: "Support",
    rows: [["Onboarding & support", "Standard", "Priority", "Dedicated White-Glove Setup"]],
  },
];

// Copy for the DineGrid Premium 3D Lab. Each step is one beat of the scroll film.
export const lab = {
  glazes: [
    { name: "Amber", color: "#e8a13c" },
    { name: "Matcha", color: "#9dbf6f" },
    { name: "Rose", color: "#e98ca4" },
  ],
  steps: [
    {
      tag: "Real-time 3D",
      title: "Not a photo. <br />A living object.",
      copy: "Premium adds an interactive 3D centrepiece, rendered live in your visitor’s browser. No video, no plugins, no download.",
    },
    {
      tag: "Exploded view",
      title: "Pull it apart <br />as you scroll.",
      copy: "Keep scrolling and the scene separates layer by layer, then comes back together. Your menu and your craft, seen from every side.",
    },
    {
      tag: "Your glaze",
      title: "Your colours, <br />live.",
      copy: "Tap a glaze to re-skin the scene instantly. Every surface, shadow and reflection follows your brand palette.",
    },
    {
      tag: "Premium",
      title: "Your café, in <br />three dimensions.",
      copy: "Premium pairs an interactive 3D dish showcase with full white-label styling, tuned to run smoothly on every screen.",
      cta: "Get DineGrid Premium",
      talk: "Premium",
    },
  ],
};
