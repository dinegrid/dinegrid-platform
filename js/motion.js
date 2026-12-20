// Small, dependency-free interaction helpers: scroll reveals, 3D card tilt,
// reading progress and a smooth FAQ accordion.

import { clamp } from "./gl.js";

export function initReveals(root = document) {
  const els = [...root.querySelectorAll("[data-reveal]")];
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  if (!("IntersectionObserver" in window) || reduced.matches) {
    els.forEach((el) => el.classList.add("is-in"));
    return;
  }
  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (e.isIntersecting) {
          e.target.classList.add("is-in");
          io.unobserve(e.target);
        }
      }
    },
    { threshold: 0.14, rootMargin: "0px 0px -6% 0px" },
  );
  els.forEach((el) => io.observe(el));
  reduced.addEventListener?.("change", () => {
    if (reduced.matches) els.forEach((el) => el.classList.add("is-in"));
  });
}

export function initProgress() {
  const bar = document.querySelector("#progress i");
  if (!bar) return;
  let raf = 0;
  const update = () => {
    raf = 0;
    const max = document.documentElement.scrollHeight - innerHeight;
    const p = max > 0 ? clamp(scrollY / max, 0, 1) : 0;
    bar.style.setProperty("--p", p.toFixed(4));
  };
  const schedule = () => {
    if (!raf) raf = requestAnimationFrame(update);
  };
  addEventListener("scroll", schedule, { passive: true });
  addEventListener("resize", schedule);
  update();
}

// Cards lean towards the pointer and catch a soft glare.
export function initTilt(root = document) {
  if (matchMedia("(hover: none)").matches) return;
  root.querySelectorAll(".plan").forEach((card) => {
    let rect = null;
    let raf = 0;
    let mx = 0;
    let my = 0;
    const apply = () => {
      raf = 0;
      if (!rect) return;
      const px = (mx - rect.left) / rect.width - 0.5;
      const py = (my - rect.top) / rect.height - 0.5;
      card.style.setProperty("--rx", (-py * 8).toFixed(2) + "deg");
      card.style.setProperty("--ry", (px * 10).toFixed(2) + "deg");
      card.style.setProperty("--mx", (mx - rect.left).toFixed(1) + "px");
      card.style.setProperty("--my", (my - rect.top).toFixed(1) + "px");
    };
    card.addEventListener("pointerenter", (e) => {
      if (e.pointerType !== "mouse") return;
      rect = card.getBoundingClientRect();
      card.classList.add("is-tilting");
    });
    card.addEventListener("pointermove", (e) => {
      if (e.pointerType !== "mouse") return;
      if (!rect) rect = card.getBoundingClientRect();
      mx = e.clientX;
      my = e.clientY;
      if (!raf) raf = requestAnimationFrame(apply);
    });
    card.addEventListener("pointerleave", () => {
      rect = null;
      card.classList.remove("is-tilting");
      card.style.setProperty("--rx", "0deg");
      card.style.setProperty("--ry", "0deg");
    });
  });
}

// Height-animated <details>; falls back to native toggling for reduced motion.
export function initAccordion(root, reduced) {
  if (!root) return;
  root.querySelectorAll("details").forEach((d) => {
    const s = d.querySelector("summary");
    const p = d.querySelector("p");
    if (!s || !p) return;
    let busy = false;
    s.addEventListener("click", (e) => {
      if (reduced.matches) return;
      e.preventDefault();
      if (busy) return;
      const pad = parseFloat(getComputedStyle(p).paddingBottom) || 0;
      p.style.overflow = "hidden";
      if (d.open) {
        busy = true;
        const h = p.offsetHeight;
        const a = p.animate(
          [
            { height: h + "px", paddingBottom: pad + "px", opacity: 1, transform: "translateY(0)" },
            { height: "0px", paddingBottom: "0px", opacity: 0, transform: "translateY(-6px)" },
          ],
          { duration: 260, easing: "cubic-bezier(.4,0,.2,1)" },
        );
        a.onfinish = () => {
          d.open = false;
          p.style.overflow = "";
          busy = false;
        };
        a.oncancel = () => {
          p.style.overflow = "";
          busy = false;
        };
      } else {
        d.open = true;
        busy = true;
        const h = p.scrollHeight;
        const a = p.animate(
          [
            { height: "0px", paddingBottom: "0px", opacity: 0, transform: "translateY(-6px)" },
            { height: h + "px", paddingBottom: pad + "px", opacity: 1, transform: "translateY(0)" },
          ],
          { duration: 360, easing: "cubic-bezier(.2,.77,.15,1)" },
        );
        a.onfinish = () => {
          p.style.overflow = "";
          busy = false;
        };
        a.oncancel = () => {
          p.style.overflow = "";
          busy = false;
        };
      }
    });
  });
}
