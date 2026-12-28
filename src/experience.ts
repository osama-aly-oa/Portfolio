import { q, reduce } from "./dom";
const roles = [
    ...document.querySelectorAll<HTMLElement>("#experience article"),
  ],
  panels = roles.map((r) => r.querySelector("details")!),
  dial = q(".dial"),
  all = q("#all");
function station(n: number) {
  dial.setAttribute("data-step", String(n));
}
let active = -1;
function highlight(n: number) {
  roles.forEach((r, i) => r.classList.toggle("active", i === n));
  q("#experience section").style.setProperty(
    "--progress",
    roles[n].offsetTop + "px",
  );
  if (n === active) return;
  station(n);
  active = n;
}
export function track() {
  const focusLine =
    innerHeight * (innerWidth <= 800 && innerHeight > 520 ? 0.6 : 0.45);
  const distances = roles.map((a) => {
    const r = a.getBoundingClientRect();
    return Math.abs(r.top + r.height * 0.45 - focusLine);
  });
  highlight(
    scrollY < 3
      ? 0
      : scrollY + innerHeight >= document.documentElement.scrollHeight - 3
        ? 2
        : distances.indexOf(Math.min(...distances)),
  );
}
const disclosureStates = panels.map((d) => ({
  open: d.open,
  animation: null as Animation | null,
}));
function sync() {
  const label = disclosureStates.every((s) => s.open)
    ? "Collapse all　−"
    : "Expand all　＋";
  if (all.textContent !== label) all.textContent = label;
  highlight(active);
}
function setPanel(i: number, open: boolean, delay = 0) {
  const state = disclosureStates[i],
    d = panels[i],
    summary = d.querySelector("summary")!;
  if (state.open === open) return;
  const start = d.getBoundingClientRect().height;
  state.open = open;
  state.animation?.cancel();
  state.animation = null;
  d.classList.remove("moving");
  summary.textContent = open ? "Show less" : "More about my work";
  if (reduce.matches || !d.animate) {
    d.open = open;
    return;
  }
  d.open = true;
  const end = open
    ? d.getBoundingClientRect().height
    : summary.getBoundingClientRect().height;
  if (Math.abs(start - end) < 1) {
    d.open = open;
    return;
  }
  d.classList.add("moving");
  const motion = d.animate([{ height: start + "px" }, { height: end + "px" }], {
    duration: open ? 420 : 340,
    delay,
    fill: "both",
    easing: "cubic-bezier(.25,.1,.25,1)",
  });
  state.animation = motion;
  motion.onfinish = () => {
    if (state.animation !== motion) return;
    d.open = open;
    motion.cancel();
    state.animation = null;
    d.classList.remove("moving");
    sync();
  };
}
panels.forEach((d, i) => {
  d.querySelector("summary")!.addEventListener("click", (e) => {
    e.preventDefault();
    setPanel(i, !disclosureStates[i].open);
    sync();
  });
  roles[i].addEventListener("focusin", () => highlight(i));
  roles[i].onpointerenter = (e) => {
    if (e.pointerType === "mouse") highlight(i);
  };
});
all.onclick = () => {
  const open = !disclosureStates.every((s) => s.open);
  let delay = 0;
  disclosureStates.forEach((s, i) => {
    if (s.open !== open) {
      setPanel(i, open, delay);
      delay += 85;
    }
  });
  sync();
};
track();
