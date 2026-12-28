import { q, reduce } from "./dom";
export function initSkills() {
  const filter = q("#filter"),
    groups = q("#groups");
  initFilterRail(filter);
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

function initFilterRail(rail: HTMLElement) {
  for (const tab of Array.from(rail.children)) {
    const revealTab = () => {
      if (rail.scrollWidth <= rail.clientWidth) return;
      const bounds = tab.getBoundingClientRect(),
        area = rail.getBoundingClientRect();
      if (bounds.left < area.left + 14 || bounds.right > area.right - 14)
        rail.scrollBy({
          left: bounds.left - area.left - 4,
          behavior: reduce.matches ? "instant" : "smooth",
        });
    };
    tab.addEventListener("click", revealTab);
    tab.addEventListener("focus", () => {
      if (tab.matches(":focus-visible")) revealTab();
    });
  }
  const shell = document.createElement("div");
  shell.className = "railShell";
  rail.before(shell);
  shell.append(rail);
  const more = document.createElement("button");
  more.className = "browseSkills";
  more.type = "button";
  more.setAttribute("aria-controls", "filter");
  more.innerHTML =
    '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12h15m-6-6 6 6-6 6"/></svg>';
  shell.append(more);
  function railState() {
    const end = rail.scrollWidth - rail.scrollLeft - rail.clientWidth < 3;
    rail.classList.toggle("atEnd", end);
    more.setAttribute(
      "aria-label",
      end ? "Back to first skill filter" : "Show more skill filters",
    );
  }
  rail.addEventListener("scroll", railState, { passive: true });
  window.addEventListener("resize", railState);
  railState();
  more.onclick = () => {
    const bounds = rail.getBoundingClientRect();
    const next = [...rail.children].find(
      (el) => el.getBoundingClientRect().right > bounds.right - 3,
    );
    rail.scrollTo({
      left:
        next && !rail.classList.contains("atEnd")
          ? rail.scrollLeft +
            next.getBoundingClientRect().left -
            bounds.left -
            4
          : 0,
      behavior: reduce.matches ? "instant" : "smooth",
    });
  };
}
