import { q, reduce, clamp, ease } from "./dom";
import { track } from "./experience";
import { initSkills } from "./skills";
import { initDialogs } from "./dialog";
initSkills();
initDialogs(stop);
const stage = q("#stage"),
  list = q("#list");
// Replay on a fresh visit or a deliberate hover, without looping offscreen.
(() => {
  const card = q(".cover4");
  let visible = false,
    active = false;
  const play = () => {
    if (visible && !card.inert && !reduce.matches) card.classList.add("action");
  };
  function syncRobot() {
    const next = visible && !card.inert && !reduce.matches;
    if (next && !active) play();
    if (!next) card.classList.remove("action");
    active = next;
  }
  new IntersectionObserver(
    ([entry]) => {
      visible = entry.intersectionRatio >= 0.4;
      syncRobot();
    },
    { threshold: [0, 0.4] },
  ).observe(stage);
  new MutationObserver(syncRobot).observe(card, {
    attributes: true,
    attributeFilter: ["inert"],
  });
  card.addEventListener("pointerenter", play);
  card.addEventListener("focusin", play);
  q(".cover4 .bot").addEventListener("animationend", (e) => {
    if (e.animationName === "runRobot") card.classList.remove("action");
  });
  reduce.addEventListener("change", syncRobot);
})();
const edges = ["#ff6f6f", "#b491ff", "#658eaf", "#ff8f41", "#bae25e"];
const colors = [
  [157, 49, 58],
  [134, 93, 191],
  [73, 138, 199],
  [212, 103, 48],
  [144, 165, 72],
];
let current = 0,
  targets: number[] = [],
  anim = 0;
function measure() {
  const mobile = innerWidth <= 800 && innerHeight > 500;
  const pin = q(".pin");
  const headerHeight = q("header").offsetHeight;
  // Center the sticky artwork and progress row in the space below the header.
  pin.style.top =
    innerWidth > 800 && innerHeight > 500
      ? `${Math.max(headerHeight, (innerHeight + headerHeight - pin.offsetHeight) / 2)}px`
      : "";
  const center = mobile
    ? (62 + pin.offsetHeight + innerHeight) / 2
    : innerHeight * 0.53;
  targets = [...list.children].map((a, i) =>
    i === 0
      ? Math.max(
          0,
          scrollY +
            q("#work").getBoundingClientRect().top -
            headerHeight,
        )
      : Math.min(
          document.documentElement.scrollHeight - innerHeight,
          scrollY +
            a.getBoundingClientRect().top +
            (a as HTMLElement).offsetHeight / 2 -
            center,
        ),
  );
  draw();
}
function draw() {
  let k = 0;
  while (k < 3 && scrollY >= targets[k + 1]) k++;
  let t = clamp(
    (scrollY - targets[k]) / Math.max(1, targets[k + 1] - targets[k]),
  );
  let p = ease(clamp((t - 0.23) / 0.54));
  if (reduce.matches) p = +(p >= 0.5);
  current = k + +(p >= 0.5);
  for (let j = 0; j < 5; j++) {
    let el = stage.children[j] as HTMLElement,
      a = list.children[j] as HTMLElement,
      incoming = j === k + 1,
      show = incoming || j === k;
    a.style.opacity = String(
      reduce.matches
        ? 1
        : Math.max(0.63, 0.58 + 0.42 * clamp(1 - Math.abs(j - k - p))),
    );
    el.style.visibility = show ? "visible" : "hidden";
    el.inert = j !== current;
    if (!show) continue;
    let x = incoming ? 1 - p : p;

    const fx = !reduce.matches;
    const tr = fx
      ? "translateY(" +
        (incoming ? 6 : -6) * x +
        "%) scale(" +
        (1 + 0.18 * x) +
        ")"
      : "none";
    const clip = fx && incoming ? "inset(" + 100 * x + "% 0 0 0)" : "none";
    const alpha = fx ? 1 : +(j === current);
    Object.assign(el.style, {
      opacity: alpha,
      transform: tr,
      clipPath: clip,
      zIndex: incoming ? 2 : 1,
      pointerEvents: j === current ? "auto" : "none",
    });
    el.querySelector("svg")!.style.transform = fx
      ? "translateY(" +
        (incoming ? -3 : 3) * x +
        "%) scale(" +
        (1 + 0.07 * x) +
        ")"
      : "none";
  }
  if (stage.style.getPropertyValue("--edge") !== edges[current])
    stage.style.setProperty("--edge", edges[current]);
  const rgb = colors[k].map((v, i) =>
    Math.round(v + (colors[k + 1][i] - v) * p),
  );
  document.body.style.setProperty("--light", "rgb(" + rgb.join(",") + ")");
  q(".digits").style.transform = "translateY(" + -32 * (k + p) + "px)";
  Array.from(q(".digits").children).forEach((d, i) =>
    d.classList.toggle("active", i === current),
  );
  q("#count").setAttribute("aria-label", "Project " + (current + 1) + " of 5");
  q(".track div").style.width = (1 + k + t) * 20 + "%";
}
function stop() {
  cancelAnimationFrame(anim);
  anim = 0;
}
window.onresize = measure;
for (const ev of ["wheel", "touchstart", "keydown"])
  window.addEventListener(ev, stop, { passive: true });
measure();
let x = 0,
  y = 0,
  targetX = 0,
  targetY = 0,
  frame = 0,
  previous = 0;
function renderTilt() {
  const dx = x * 1.12,
    dy = y * 1.12;
  for (const [key, value] of Object.entries({
    rx: -dy * 8 + "deg",
    ry: dx * 10 + "deg",
    dx: dx * 26 + "px",
    dy: dy * 24 + "px",
    lift: String(1 + Math.hypot(x, y) * 0.0095),
    glowX: 50 + x * 94 + "%",
    glowY: 50 + y * 92 + "%",
    rimX: 50 + x * 115 + "%",
    rimY: 50 + y * 115 + "%",
  }))
    stage.style.setProperty("--" + key, value);
}
function animateTilt(now: number) {
  const elapsed = clamp((now - previous) / 40) * 40;
  previous = now;
  const step =
    1 - Math.exp(-elapsed / (stage.hasAttribute("data-lit") ? 86 : 100));
  x += (targetX - x) * step;
  y += (targetY - y) * step;
  const done = Math.abs(x - targetX) + Math.abs(y - targetY) < 0.001;
  if (done) {
    x = targetX;
    y = targetY;
  }
  renderTilt();
  frame = done ? 0 : requestAnimationFrame(animateTilt);
}
function aim(a: number, b: number) {
  targetX = a;
  targetY = b;
  if (!frame) {
    previous = performance.now();
    frame = requestAnimationFrame(animateTilt);
  }
}
function resetTilt() {
  stage.removeAttribute("data-lit");
  aim(0, 0);
}
stage.onpointermove = (e) => {
  if (reduce.matches || e.pointerType !== "mouse") return;
  const r = stage.getBoundingClientRect();
  stage.toggleAttribute("data-lit", true);
  aim(
    clamp((e.clientX - r.left) / r.width) - 0.5,
    clamp((e.clientY - r.top) / r.height) - 0.5,
  );
};
stage.onpointerleave = stage.onpointercancel = resetTilt;
window.addEventListener("blur", resetTilt);
reduce.addEventListener("change", () => {
  stage.removeAttribute("data-lit");
  cancelAnimationFrame(frame);
  frame = x = y = targetX = targetY = 0;
  renderTilt();
});

const navLinks = [
  ...document.querySelectorAll<HTMLAnchorElement>('nav a[href^="#"]'),
];
function transition() {
  const top = q(".bridge").getBoundingClientRect().top;
  const progress = reduce.matches
    ? 1
    : ease(clamp((innerHeight - top) / (innerHeight * 0.65)));
  q(".bridge span").style.transform = "scaleX(" + progress + ")";
  const entry = clamp(
    (innerHeight - q("#work").getBoundingClientRect().top) /
      (innerHeight * 0.65),
  );
  q("#halo").style.opacity = String(
    reduce.matches
      ? entry > 0.5 && top > 0
        ? 0.3
        : 0
      : 0.33 * (1 - progress) * ease(entry),
  );
  let pos = -1;
  navLinks.forEach((a, i) => {
    if (q(a.hash).getBoundingClientRect().top <= innerHeight * 0.42) pos = i;
  });
  if (scrollY + innerHeight >= document.documentElement.scrollHeight - 2)
    pos = 4;
  navLinks.forEach((a, i) => a.classList.toggle("active", pos === i));
}
function jump(href: string) {
  stop();
  const target = href === "#" ? null : q<HTMLElement>(href);
  const start = scrollY;
  const limit = Math.max(
    0,
    document.documentElement.scrollHeight - innerHeight,
  );
  const goal = target
    ? Math.max(
        0,
        Math.min(
          limit,
          start + target.getBoundingClientRect().top - q("header").offsetHeight,
        ),
      )
    : 0;
  const delta = goal - start;
  function finish() {
    anim = 0;
    const focus = target || q<HTMLElement>(".wordmark");
    focus.setAttribute("tabindex", "-1");
    focus.focus({ preventScroll: true });
  }
  if (reduce.matches || Math.abs(delta) < 4) {
    window.scrollTo(0, goal);
    finish();
    return;
  }
  const duration = Math.min(1250, 490 + Math.sqrt(Math.abs(delta)) * 12);
  const begin = performance.now();
  function step(time: number) {
    const u = clamp((time - begin) / duration),
      v = u * u * (3 - 2 * u);
    window.scrollTo(0, start + delta * v);
    if (u < 1) anim = requestAnimationFrame(step);
    else finish();
  }
  anim = requestAnimationFrame(step);
}
document.querySelectorAll<HTMLElement>('a[href^="#"]').forEach(
  (a) =>
    (a.onclick = (event) => {
      event.preventDefault();
      jump(a.getAttribute("href")!);
    }),
);
window.addEventListener(
  "pointerdown",
  () => {
    if (anim) stop();
  },
  { passive: true },
);
let queued = false;
const sections = ["#work", "#experience", "#stack", "#about", "#contact"].map(
  (selector) => q(selector),
);
const reveals = (
  [
    ["#work .title", 0, 22],
    ["#stage", 0, 30],
    [".bridge", 0, 13],
    ["#experience aside h2", 0, 22],
    ["#experience .dial", 0, 18],
    ["#stack h2", 0, 22],
    ["#filter", 0, 13],
    ["#about>div:first-child", 0, 20],
    ["#about>div:last-child", 0, 26],
  ] as [string, number, number][]
).map(([selector, x, y]) => ({ el: q(selector), x, y, last: 0 }));

const signature = document.querySelectorAll<SVGPathElement>("#name svg path");
let pen: Animation[] = [];
function writeName() {
  pen.forEach((a) => a.cancel());
  pen = [];
  if (reduce.matches) return;
  let delay = 120;
  for (const path of signature) {
    if (!path.animate) continue;
    const len = path.getTotalLength(),
      duration = len * 1.28;
    path.style.strokeDasharray = len + " " + len;
    pen.push(
      path.animate(
        [{ strokeDashoffset: String(len) }, { strokeDashoffset: "0" }],
        {
          duration,
          delay,
          easing: "cubic-bezier(.33,.15,.66,.88)",
          fill: "backwards",
        },
      ),
    );
    delay += duration + 20;
  }
}
writeName();
const introMask = q("#introMask"),
  introHero = q("#hero");
const edge = Array.from({ length: 49 }, (_, i) => {
  const x = 1 - i / 48;
  return [x * 100, Math.sqrt(1 - ((x - 0.5) / 0.94) ** 2)];
});
let previousExit = -1;
function revealWork(distance: number, still: boolean) {
  const p = still ? 0 : clamp(scrollY / Math.max(1, distance));
  if (p === previousExit) return;
  previousExit = p;
  const t = ease(p);
  introHero.style.opacity = t === 0 ? "" : String(1 - 0.92 * t);
  introHero.style.transform =
    t === 0 ? "" : "translateY(" + -11 * t + "%) scale(" + (1 - 0.18 * t) + ")";
  introMask.style.visibility = p >= 1 ? "hidden" : "visible";
  introMask.style.pointerEvents = t > 0.56 ? "none" : "auto";
  if (t === 0 || t === 1) {
    introMask.style.clipPath = "none";
    return;
  }
  const contour = edge.map(
    ([x, ratio]) =>
      x.toFixed(3) +
      "% " +
      (101 + 14 * (1 - t) - 120 * t * ratio).toFixed(3) +
      "%",
  );
  introMask.style.clipPath = "polygon(0 0,100% 0," + contour.join(",") + ")";
}

function paint() {
  queued = false;
  const h = innerHeight,
    still = reduce.matches,
    bottom = scrollY + h >= document.documentElement.scrollHeight - 2;
  const curves = [sections[1], sections[4]].map((el, index) => {
    const rect = el.getBoundingClientRect();
    const available =
      document.documentElement.scrollHeight - scrollY - rect.top;
    const travel = Math.max(
      1,
      Math.min(h * (index === 1 ? 0.88 : 0.82), available),
    );
    const amount = still ? 1 : ease(clamp((h - rect.top) / travel));
    return 1 - amount;
  });
  const lines = sections.map((el) =>
    still
      ? 1
      : ease(
          clamp((h - el.getBoundingClientRect().top) / Math.min(360, h * 0.46)),
        ),
  );
  const motion = reveals.map(({ el, last }) => {
    if (still || bottom) return 1;
    const top = el.getBoundingClientRect().top - last;
    return 1 - Math.pow(1 - clamp((h - top) / Math.min(260, h * 0.32)), 3);
  });
  revealWork(targets[0], still);
  track();
  transition();
  [q(".paper"), q(".outro")].forEach((surface, i) => {
    const f = curves[i];
    if (!i)
      surface.style.setProperty(
        "--depth",
        Math.min(175, innerWidth * 0.15, h * 0.2) * f + "px",
      );
    if (!i)
      surface.style.setProperty(
        "--drift",
        Math.min(100, innerWidth * 0.09) * f + "px",
      );
    if (i === 1) {
      const hidden = still ? 0 : clamp(f);
      const depth = Math.min(225, h * 0.26, innerWidth * 0.19);
      surface.style.setProperty("--curve", String(hidden));
      surface.style.setProperty("--reveal", -depth * hidden + "px");
      surface.style.setProperty("--rule", String(1 - hidden));
      surface.style.setProperty(
        "--slide",
        Math.min(105, innerWidth * 0.11) * hidden + "px",
      );
    }
  });
  sections.forEach((el, i) =>
    el.style.setProperty("--line-progress", String(lines[i])),
  );
  reveals.forEach((r, i) => {
    const y = (1 - motion[i]) * r.y;
    r.last = y;
    r.el.style.translate =
      r.el === q("#experience aside h2")
        ? -curves[0] * Math.min(innerWidth * 0.04, 54) + "px " + y + "px"
        : y < 0.05
          ? "none"
          : "0 " + y + "px";
    // Keep text legible during the reveal without changing its travel or timing.
    const floor = r.el.matches("#work .title, #stack h2")
      ? 0.48
      : r.el.matches("#about > div")
        ? 0.65
        : 0.35;
    r.el.style.opacity = String(floor + (1 - floor) * motion[i]);
  });
  draw();
}
function schedule() {
  if (!queued) {
    queued = true;
    requestAnimationFrame(paint);
  }
}
window.addEventListener("scroll", schedule, { passive: true });
window.addEventListener("resize", schedule);
window.addEventListener("load", schedule);
if (typeof ResizeObserver !== "undefined") {
  const heroSize = new ResizeObserver(() => {
    measure();
    schedule();
  });
  heroSize.observe(introHero);
  const ro = new ResizeObserver(schedule);
  sections.forEach((el) => ro.observe(el));
}
reduce.onchange = () => {
  stop();
  writeName();
  measure();
  schedule();
};
paint();
(() => {
  const about = q("#about");
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.intersectionRatio >= 0.32) about.classList.add("seen");
        else if (!entry.isIntersecting) about.classList.remove("seen");
      }
    },
    { threshold: [0, 0.32] },
  );
  observer.observe(q("#route"));
})();

(() => {
  const menu = q("#menu"),
    nav = q("#siteNav");
  function show(open: boolean) {
    nav.inert = !open;
    menu.setAttribute("aria-expanded", String(open));
    menu.textContent = open ? "Close　×" : "Menu　☰";
  }
  show(false);
  menu.onclick = () => show(menu.getAttribute("aria-expanded") !== "true");
  q("header").addEventListener("click", (e) => {
    if ((e.target as Element).closest("a")) show(false);
  });
  document.addEventListener("click", (e) => {
    if (!(e.target as Element).closest("header")) show(false);
  });
  document.addEventListener("focusin", (e) => {
    if (!(e.target as Element).closest("header")) show(false);
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && menu.getAttribute("aria-expanded") === "true") {
      show(false);
      menu.focus();
    }
  });
  window.addEventListener("load", measure);
})();

(() => {
  const controls = document.querySelectorAll<HTMLButtonElement>(
    ".pill,.outro .contactButton,#all,.bridge a:first-child,#filter button,#menu",
  );
  controls.forEach((button) => {
    const reset = () => (button.style.translate = "none");
    button.onpointermove = (e) => {
      if (reduce.matches || button.disabled || e.pointerType !== "mouse")
        return;
      const r = button.getBoundingClientRect();
      const x = clamp((e.clientX - r.left) / r.width) - 0.5,
        y = clamp((e.clientY - r.top) / r.height) - 0.5;
      const range = button.id === "magnet" ? 22 : Math.min(15, r.width * 0.11);
      button.style.translate = x * range + "px " + y * range * 0.62 + "px";
    };
    button.onpointerleave = reset;
    button.onpointercancel = reset;
    button.onpointerdown = reset;
    button.onblur = reset;
  });
})();

const counter = new IntersectionObserver(
  (entries) =>
    entries.forEach(({ target, isIntersecting }) => {
      if (!isIntersecting) return;
      counter.unobserve(target);
      if (reduce.matches) return;
      const count = (target as HTMLElement).dataset.count!;
      const start = performance.now();
      function tick(now: number) {
        const t = clamp((now - start) / 850);
        const value = Math.round(Number(count) * (1 - (1 - t) ** 3));
        // Reserve the second digit only while counting, with no trailing gap.
        target.textContent = String(value).padStart(count.length, "\u2007") + "+";
        if (t < 1) requestAnimationFrame(tick);
      }
      requestAnimationFrame(tick);
    }),
  { threshold: 0.65 },
);
document.querySelectorAll("[data-count]").forEach((x) => counter.observe(x));
