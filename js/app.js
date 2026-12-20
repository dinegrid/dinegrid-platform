import { sites, plans, lab, compare } from "./content.js";
import { contact } from "./contact.js";
import { initAtmosphere } from "./atmosphere.js";
import { initLab } from "./lab.js";
import { initReveals, initProgress, initTilt, initAccordion } from "./motion.js";

const $ = (q) => document.querySelector(q);
const stage = $("#stage");
const work = $("#work");
const labSection = $("#lab");
const plansSection = $("#plans");
const faqSection = $("#faq");
const header = $("header");
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const link = (i) => "https://" + sites[i].id + ".dinegrid.site/";

/* ------------------------------------------------------------------ *
 *  Hero atmosphere: living colour field behind the showcase
 * ------------------------------------------------------------------ */
const atmo = initAtmosphere($("#atmo"), stage, reduced);
if (atmo) stage.classList.add("gl-ready");

/* ------------------------------------------------------------------ *
 *  Showcase carousel
 * ------------------------------------------------------------------ */
const buttons = sites.map((s, i) => {
  const b = document.createElement("button");
  b.innerHTML = "<span>0" + (i + 1) + "</span>" + s.name;
  b.onclick = () => go(i);
  $("#picker").append(b);
  const img = new Image();
  img.src = "assets/" + s.id + ".png";
  return b;
});

// Kinetic headline: split the name into individually animated letters.
function setTitle(name) {
  const el = $("#name");
  el.innerHTML =
    '<span class="sr-only">' +
    name +
    "</span>" +
    [...name]
      .map((ch, i) => '<span class="ch" aria-hidden="true" style="--i:' + i + '">' + ch + "</span>")
      .join("");
}

let current = -1;
function display(i) {
  if (i === current) return;
  const s = sites[i],
    direction = i > current ? 1 : -1,
    first = current < 0;
  stage.dataset.index = i;
  for (const key of ["base", "light", "accent", "dark"])
    stage.style.setProperty("--" + key, s[key]);
  buttons.forEach((btn, j) => btn.setAttribute("aria-pressed", j === i));
  $("#number").textContent = "0" + (i + 1) + " / 03";
  setTitle(s.name);
  $("#intro").textContent = s.copy;
  $("#screen").src = "assets/" + s.id + ".png";
  $("#screen").alt = "The Brew Corner — " + s.name + " homepage";
  for (const a of ["#phone", "#seal", "#live"]) $(a).href = link(i);
  $("#phone").setAttribute("aria-label", "Open " + s.name + " website in a new tab");
  $("#seal").setAttribute(
    "aria-label",
    "LIVE DEMO ✳ LIVE DEMO ✳ LIVE DEMO ✳ — open " +
      s.name +
      " website in a new tab",
  );
  $("#live").setAttribute(
    "aria-label",
    "Visit website — " + s.name + " demo, opens in a new tab",
  );
  atmo?.setPalette(s, first || reduced.matches);
  if (!first && !reduced.matches) {
    const reveal = (q, start, ms) => {
      const el = $(q);
      el.getAnimations()
        .filter((a) => a.id === "reveal")
        .forEach((a) => a.cancel());
      el.animate([start, { opacity: 1, transform: "none" }], {
        id: "reveal",
        duration: ms,
        easing: "cubic-bezier(.2,.77,.15,1)",
      });
    };
    reveal("h1", { opacity: 0, transform: "translateY(" + direction * 52 + "px)" }, 560);
    reveal("#intro", { opacity: 0, transform: "translateX(" + direction * 24 + "px)" }, 680);
    reveal(
      "#tilt",
      {
        opacity: 0.45,
        transform:
          "translateY(" +
          direction * 20 +
          "%) rotateY(" +
          direction * 42 +
          "deg) rotateZ(" +
          direction * 14 +
          "deg)",
      },
      740,
    );
    reveal("#food", { opacity: 0, transform: "translateY(35%) scale(.66) rotate(-34deg)" }, 850);
  }
  current = i;
}

function go(i) {
  const n = (i + sites.length) % sites.length;
  window.scrollTo({
    top: n * stage.offsetHeight,
    behavior: reduced.matches ? "instant" : "smooth",
  });
}

const navLinks = [...document.querySelectorAll("nav a")];
let lastZone = "";

function sync() {
  const p = Math.max(0, Math.min(2, scrollY / stage.offsetHeight));
  // The phone rolls through the change while the foreground travels faster.
  // All motion follows the same scroll position, including when scrolling back.
  const v = reduced.matches ? 0 : Math.sin(p * Math.PI);
  const offset = reduced.matches ? 0 : Math.sin(p * 2 * Math.PI);
  const style = stage.style;
  style.setProperty("--turn", -v * 18 + "deg");
  style.setProperty("--yaw", offset * 24 + "deg");
  style.setProperty("--twist", offset * 28 + "deg");
  style.setProperty("--fly", v * v * -7 + "%");
  style.setProperty("--rise", offset * 10 + "%");
  display(Math.max(0, Math.min(2, Math.round(p))));
  atmo?.setScroll(p / 2);

  // Which chapter sits under the header?
  const y = scrollY + header.offsetHeight * 0.55;
  const workEnd = work.offsetTop + work.offsetHeight;
  const plansTop = plansSection.offsetTop;
  const faqTop = faqSection.offsetTop;
  const footTop = faqTop + faqSection.offsetHeight;
  let zone = "hero";
  let active = 0;
  if (y >= footTop) {
    zone = "dark";
    active = 3;
  } else if (y >= faqTop) {
    zone = "paper";
    active = 3;
  } else if (y >= plansTop) {
    zone = "paper";
    active = 2;
  } else if (y >= workEnd - 1) {
    zone = "dark";
    active = 1;
  }
  if (zone !== lastZone) {
    lastZone = zone;
    header.classList.toggle("paperbar", zone === "paper");
    header.classList.toggle("darkbar", zone === "dark");
    document.body.dataset.zone = zone === "dark" ? "dark" : "light";
  }
  navLinks.forEach((a, j) => {
    if (j === active) a.setAttribute("aria-current", "location");
    else a.removeAttribute("aria-current");
  });
}

$("#prev").onclick = () => go(current - 1);
$("#next").onclick = () => go(current + 1);
addEventListener("keydown", (e) => {
  if (
    $("dialog[open]") ||
    e.altKey ||
    e.metaKey ||
    e.ctrlKey ||
    scrollY > 2.1 * stage.offsetHeight
  )
    return;
  if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
    e.preventDefault();
    go(current + (e.key === "ArrowRight" ? 1 : -1));
  }
});
let touch;
stage.addEventListener("touchstart", (e) => (touch = e.touches[0]), { passive: true });
stage.addEventListener(
  "touchend",
  (e) => {
    if (!touch) return;
    const dx = touch.clientX - e.changedTouches[0].clientX,
      dy = touch.clientY - e.changedTouches[0].clientY;
    if (Math.abs(dx) > 52 && Math.abs(dx) > 2 * Math.abs(dy)) go(current + Math.sign(dx));
    touch = null;
  },
  { passive: true },
);
stage.onpointermove = (e) => {
  if (reduced.matches || e.pointerType !== "mouse") return;
  const x = e.clientX / innerWidth - 0.5,
    y = e.clientY / innerHeight - 0.5;
  const style = $("#visual").style;
  style.setProperty("--x", x * 21 + "deg");
  style.setProperty("--y", -y * 18 + "deg");
  style.setProperty("--dx", -x * 23 + "px");
  style.setProperty("--dy", -y * 23 + "px");
  atmo?.setPointer(e.clientX / innerWidth, e.clientY / innerHeight);
};

/* ------------------------------------------------------------------ *
 *  Plans & pricing
 * ------------------------------------------------------------------ */
const inr = (n) => n.toLocaleString("en-IN");
const billingButtons = [...document.querySelectorAll(".billing [data-billing]")];
let billing = "yearly";

function priceMarkup(p, mode) {
  const yearly = mode === "yearly";
  return (
    '<div class="price-main"><span class="cur">₹</span><span class="amt">' +
    inr(yearly ? p.price.yearly : p.price.monthly) +
    '</span><span class="per">/' +
    (yearly ? "yr" : "mo") +
    "</span></div>" +
    '<div class="price-sub"><span class="eff">' +
    (yearly ? "₹" + inr(p.price.eff) + "/mo effective" : "Billed monthly") +
    '</span><span class="save' +
    (yearly ? "" : " save--ghost") +
    '">' +
    (yearly
      ? "Save ₹" + inr(p.price.save) + " (" + p.price.pct + "%)"
      : "Yearly saves ₹" + inr(p.price.save) + " (" + p.price.pct + "%)") +
    "</span></div>"
  );
}

$("#tiers").innerHTML = plans
  .map((p, i) => {
    const premium = p.id === "premium";
    const examples = p.examples
      .map((ex) =>
        ex.site != null
          ? '<a href="' +
            link(ex.site) +
            '" target="_blank" rel="noopener">' +
            sites[ex.site].name +
            " demo ↗</a>"
          : '<a href="' + ex.href + '">' + ex.label + " ↑</a>",
      )
      .join("");
    return (
      '<article class="plan' +
      (premium ? " plan--premium" : "") +
      '" data-plan="' +
      p.id +
      '" data-reveal style="' +
      (p.tint ? "--color:" + p.tint + ";" : "") +
      "--rd:" +
      i * 0.09 +
      's">' +
      '<div class="plan-top"><div class="meta">Plan 0' +
      (i + 1) +
      "</div>" +
      (p.badge ? '<span class="plan-badge"><i></i> ' + p.badge + "</span>" : "") +
      "</div>" +
      "<h3>" +
      p.name +
      '</h3><p class="plan-for">' +
      p.for +
      '</p><div class="plan-price" data-billing="' +
      billing +
      '">' +
      priceMarkup(p, billing) +
      "</div><ul>" +
      p.features.map((f) => "<li>" + f + "</li>").join("") +
      '</ul><div class="examples">' +
      examples +
      '</div><button class="cta" data-talk="' +
      p.name +
      '">Enquire about ' +
      p.name +
      ' <span class="ne"></span></button></article>'
    );
  })
  .join("");

function setBilling(mode) {
  if (mode === billing) return;
  billing = mode;
  billingButtons.forEach((b) =>
    b.setAttribute("aria-pressed", String(b.dataset.billing === mode)),
  );
  plans.forEach((p) => {
    const el = document.querySelector('.plan[data-plan="' + p.id + '"] .plan-price');
    if (!el) return;
    el.dataset.billing = mode;
    el.innerHTML = priceMarkup(p, mode);
    if (!reduced.matches) {
      el.animate(
        [
          { opacity: 0, transform: "translateY(9px)" },
          { opacity: 1, transform: "none" },
        ],
        { duration: 420, easing: "cubic-bezier(.2,.77,.15,1)" },
      );
    }
  });
  const status = $("#billing-status");
  if (status)
    status.textContent =
      mode === "yearly" ? "Showing yearly prices." : "Showing monthly prices.";
}
billingButtons.forEach((b) => (b.onclick = () => setBilling(b.dataset.billing)));

// Full capability matrix, rendered from the pricing sheet data.
const tcell = (v, j) => {
  const g = j === 1 ? " g" : "";
  if (v == null)
    return (
      '<td class="cmp-no' +
      g +
      '"><span aria-hidden="true">—</span><span class="vh">Not included</span></td>'
    );
  if (v === "Included") return '<td class="cmp-yes' + g + '">Included</td>';
  return '<td class="cmp-text' + g + '">' + v + "</td>";
};
$("#compare-table").innerHTML =
  "<thead><tr>" +
  '<th scope="col">Capability</th>' +
  '<th scope="col"><b>Starter</b><span>₹899/mo</span></th>' +
  '<th scope="col" class="g"><b>Growth <em>Flagship</em></b><span>₹1,499/mo</span></th>' +
  '<th scope="col"><b>Premium</b><span>₹1,999/mo</span></th>' +
  "</tr></thead>" +
  compare
    .map(
      (grp) =>
        '<tbody><tr class="cmp-group"><th colspan="4" scope="colgroup"><span>' +
        grp.group +
        "</span></th></tr>" +
        grp.rows
          .map(
            (r) =>
              '<tr><th scope="row">' +
              r[0] +
              "</th>" +
              r
                .slice(1)
                .map(tcell)
                .join("") +
              "</tr>",
          )
          .join("") +
        "</tbody>",
    )
    .join("");

/* ------------------------------------------------------------------ *
 *  Premium 3D Lab copy + controls
 * ------------------------------------------------------------------ */
const total = lab.steps.length;
$("#lab-steps").innerHTML = lab.steps
  .map(
    (s, i) =>
      '<article class="lab-step' +
      (i === 0 ? " is-active" : "") +
      '"><div class="lab-num"><b>0' +
      (i + 1) +
      " / 0" +
      total +
      "</b> " +
      s.tag +
      "</div><h2>" +
      s.title +
      "</h2><p>" +
      s.copy +
      "</p>" +
      (s.cta
        ? '<button class="cta" data-talk="' +
          (s.talk || "Premium") +
          '">' +
          s.cta +
          ' <span class="ne"></span></button>'
        : "") +
      "</article>",
  )
  .join("");
$("#glazes").innerHTML =
  '<span class="glaze-label">Glaze</span>' +
  lab.glazes
    .map(
      (g, i) =>
        '<button class="glaze" type="button" style="--g:' +
        g.color +
        '" data-glaze="' +
        g.color +
        '" data-name="' +
        g.name +
        '" aria-label="' +
        g.name +
        ' glaze" title="' +
        g.name +
        '" aria-pressed="' +
        (i === 0) +
        '"></button>',
    )
    .join("") +
  '<output class="glaze-name">' +
  lab.glazes[0].name +
  "</output>";

contact();

/* ------------------------------------------------------------------ *
 *  Motion systems
 * ------------------------------------------------------------------ */
initLab(labSection, reduced);
initReveals(document);
initTilt(document);
initProgress();
initAccordion($("#questions"), reduced);

let frame;
function schedule() {
  if (!frame)
    frame = requestAnimationFrame(() => {
      frame = 0;
      sync();
    });
}
addEventListener("scroll", schedule, { passive: true });
addEventListener("resize", () => {
  atmo?.resize();
  schedule();
});
reduced.addEventListener("change", schedule);
sync();

const qr = $("#qr");
$(".scan").onclick = () => {
  $("#qtitle").textContent = sites[current].name;
  $("#qr img").src = "assets/" + sites[current].id + "-qr.svg";
  $("#qr a").href = link(current);
  $("#qr a").textContent = new URL(link(current)).hostname;
  qr.showModal();
};
$("#qr .close").onclick = () => qr.close();
qr.onclick = (e) => {
  if (e.target === qr && !qr.matches(":hover")) qr.close();
};
