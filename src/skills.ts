import { q, reduce } from "./dom";
export function initSkills() {
  const filter = q("#filter"),
    groups = q("#groups");
  const skillButtons = Array.from(
    groups.querySelectorAll<HTMLButtonElement>(".skill"),
  );
  function clearSkill() {
    skillButtons.forEach((b) => b.setAttribute("aria-pressed", "false"));
  }
  for (const button of skillButtons) {
    const inner = button.firstElementChild as HTMLElement;
    const reset = () => (inner.style.translate = "none");
    button.onpointermove = (e) => {
      if (reduce.matches || e.pointerType !== "mouse") return;
      const r = button.getBoundingClientRect();
      inner.style.translate =
        ((e.clientX - r.left) / r.width - 0.5) * Math.min(19, r.width * 0.23) +
        "px " +
        ((e.clientY - r.top) / r.height - 0.5) * 10 +
        "px";
    };
    button.onpointerleave = button.onpointercancel = button.onblur = reset;
    button.onclick = () => {
      const active = button.getAttribute("aria-pressed") === "true";
      clearSkill();
      if (!active) button.setAttribute("aria-pressed", "true");
    };
    button.onkeydown = (e) => {
      if (e.key === "Escape") clearSkill();
    };
    button.onfocus = () =>
      button.parentElement!.classList.remove("pendingSkill");
  }
  const skillRows = Array.from(groups.children) as HTMLElement[];
  const skillObserver = new IntersectionObserver(
    (entries) => {
      for (const {
        target: row,
        isIntersecting,
        boundingClientRect: rect,
      } of entries) {
        if ((row as HTMLElement).hidden || reduce.matches) continue;
        const skills = row.querySelectorAll("li");
        if (isIntersecting) {
          skills.forEach((li, i) => {
            if (!li.classList.contains("pendingSkill")) return;
            li.classList.remove("pendingSkill");
            if (!li.animate || li.matches(":focus-within")) return;
            li.animate(
              [
                { opacity: 0, transform: "translate3d(0,10px,0)" },
                { opacity: 1, transform: "translate3d(0,0,0)" },
              ],
              {
                duration: 490,
                delay: i * 36,
                easing: "cubic-bezier(.2,.65,.28,1)",
                fill: "backwards",
              },
            );
          });
        } else if (rect.top > innerHeight + 64) {
          skills.forEach((li) => li.classList.add("pendingSkill"));
        }
      }
    },
    { rootMargin: "0px 0px 72px 0px" },
  );
  function observeSkills() {
    skillObserver.disconnect();
    for (const row of skillRows) {
      for (const li of row.querySelectorAll("li")) {
        li.getAnimations().forEach((a) => a.cancel());
        li.classList.toggle(
          "pendingSkill",
          !reduce.matches && !row.hidden && !li.matches(":focus-within"),
        );
      }
      if (!row.hidden && !reduce.matches) skillObserver.observe(row);
    }
  }
  reduce.addEventListener("change", () => {
    groups.style.height = "auto";
    skillButtons.forEach(
      (b) => ((b.firstElementChild as HTMLElement).style.translate = "none"),
    );
    if (reduce.matches) observeSkills();
    else
      skillRows.forEach((row) => {
        if (!row.hidden) skillObserver.observe(row);
      });
  });
  let resizeTimer: number | undefined;
  function select(n: number) {
    if (filter.children[n].getAttribute("aria-pressed") === "true") return;
    const initial = groups.offsetHeight;
    clearTimeout(resizeTimer);
    clearSkill();
    Array.from(filter.querySelectorAll("button")).forEach((b, i) =>
      b.setAttribute("aria-pressed", String(i === n)),
    );
    Array.from(groups.querySelectorAll<HTMLElement>(".group")).forEach(
      (g, i) => (g.hidden = n !== 0 && i !== n - 1),
    );
    observeSkills();
    groups.style.transition = "none";
    groups.style.height = "auto";
    if (!reduce.matches && initial && groups.scrollHeight) {
      groups.style.transition = "none";
      groups.style.height = "auto";
      const dest = groups.offsetHeight;
      if (initial !== dest) {
        groups.style.height = initial + "px";
        void groups.offsetHeight;
        groups.style.transition = "";
        groups.style.height = dest + "px";
        resizeTimer = window.setTimeout(
          () => (groups.style.height = "auto"),
          490,
        );
      } else groups.style.transition = "";
    } else groups.style.transition = "";
  }
  Array.from(filter.querySelectorAll("button")).forEach(
    (b, i) => (b.onclick = () => select(i)),
  );
  select(0);
}
