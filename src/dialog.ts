import { q, reduce } from "./dom";
const dlg = q<HTMLDialogElement>("dialog");
const details =
  document.querySelectorAll<HTMLTemplateElement>(".project-detail");
function showMedia(project: number) {
  const travel = project === 3,
    dvld = project === 2;
  const folder = travel ? "wanderlust" : dvld ? "dvld" : "devtrail";
  const viewer = q("dialog .viewer"),
    opts = q("dialog .options");
  const names = travel
    ? ["Weather", "Destination", "Long weekends", "My plans"]
    : dvld
      ? ["Applications", "Licence class", "Vision test", "Licence"]
      : ["Journey", "Session Studio", "Knowledge Hub", "Overview"];
  const alts = travel
    ? [
        "Hourly weather forecast for Istanbul",
        "Destination dashboard for Türkiye",
        "Long weekends and bridge days in Türkiye",
        "Saved holidays and weekends from Egypt and Türkiye",
      ]
    : dvld
      ? [
          "Local applications and available test appointments",
          "Selecting a licence class",
          "Vision test appointment and progress",
          "Validity and status of a replacement licence",
        ]
      : [
          "Weekly project milestones connected on a timeline",
          "Session draft with a project, date and simulated suggestions",
          "A searchable list of challenges and learning notes",
          "Activity calendar and coding session totals",
        ];
  viewer.classList.add("gallery");
  viewer.style.setProperty(
    "--ratio",
    travel ? "1440/980" : dvld ? "1388/1079" : "1440/1000",
  );
  const shots = names.map((_, i) => {
    const node = new Image();
    node.alt = alts[i];
    node.src = `./${folder}/${i + 1}.png`;
    return node;
  });
  let latest = -1;
  async function pick(i: number) {
    if (i === latest) return;
    latest = i;
    Array.from(opts.children).forEach((b, j) =>
      b.setAttribute("aria-pressed", String(i === j)),
    );
    const node = shots[i];
    try {
      await node.decode();
    } catch {
      if (!node.naturalWidth) {
        if (latest === i) {
          latest = shots.indexOf(viewer.lastElementChild as HTMLImageElement);
          Array.from(opts.children).forEach((b, j) =>
            b.setAttribute("aria-pressed", String(latest === j)),
          );
          if (!viewer.firstElementChild)
            viewer.textContent = "Image unavailable";
        }
        return;
      }
    }
    if (i !== latest || !viewer.isConnected) return;
    const previous = viewer.lastElementChild;
    if (!previous || reduce.matches || !node.animate) {
      viewer.replaceChildren(node);
      return;
    }
    if (previous === node) return;
    previous.getAnimations().forEach((a) => a.finish());
    previous.setAttribute("aria-hidden", "true");
    node.removeAttribute("aria-hidden");
    viewer.replaceChildren(previous, node);
    const fade = node.animate([{ opacity: 0 }, { opacity: 1 }], {
      duration: 180,
      easing: "ease-out",
    });
    fade.onfinish = () => {
      if (viewer.lastElementChild === node) previous.remove();
    };
  }
  names.forEach((n, i) => {
    const b = document.createElement("button");
    b.textContent = n;
    b.onclick = () => pick(i);
    opts.append(b);
  });
  const shell = document.createElement("div");
  shell.className = "mediaRail";
  const more = document.createElement("button");
  more.type = "button";
  more.className = "browseSkills";
  more.innerHTML =
    '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12h15m-6-6 6 6-6 6"/></svg>';
  opts.before(shell);
  shell.append(opts, more);
  function sync() {
    more.hidden = opts.scrollWidth <= shell.clientWidth + 1;
    const end = opts.scrollWidth - opts.clientWidth - opts.scrollLeft < 3;
    opts.classList.toggle("atEnd", end);
    more.setAttribute(
      "aria-label",
      end ? "Back to first image tab" : "Show more image tabs",
    );
  }
  function reveal(b: Element) {
    const r = b.getBoundingClientRect(),
      area = opts.getBoundingClientRect();
    if (r.left < area.left + 3 || r.right > area.right - 3)
      opts.scrollBy({
        left: r.left - area.left - 4,
        behavior: reduce.matches ? "instant" : "smooth",
      });
  }
  for (const btn of Array.from(opts.children)) {
    btn.addEventListener("click", () => reveal(btn));
    btn.addEventListener("focus", () => {
      if (btn.matches(":focus-visible")) reveal(btn);
    });
  }
  more.onclick = () => {
    const edge = opts.getBoundingClientRect().right;
    const next = Array.from(opts.children).find(
      (el) => el.getBoundingClientRect().right > edge - 2,
    );
    if (next && !opts.classList.contains("atEnd")) reveal(next);
    else
      opts.scrollTo({
        left: 0,
        behavior: reduce.matches ? "instant" : "smooth",
      });
  };
  opts.addEventListener("scroll", sync, { passive: true });
  const observer = new ResizeObserver(sync);
  observer.observe(shell);
  dlg.addEventListener("close", () => observer.disconnect(), { once: true });
  sync();
  pick(0);
}
export function initDialogs(stop: () => void) {
  initDemoPlayer();
  q(".split").onclick = (e) => {
    if (!(e.target instanceof Element)) return;
    const b = e.target.closest<HTMLButtonElement>("button[data-n]");
    if (!b) return;
    const index = Number(b.dataset.n);
    dlg.replaceChildren(details[index].content.cloneNode(true));
    q("dialog .close").onclick = () => dlg.close();
    dlg.showModal();
    dlg.scrollTop = 0;
    if (index >= 1 && index <= 3) showMedia(index);
    if (index === 4) {
      const poster = new Image();
      poster.src = "./robot/1.jpg";
      poster.alt = "Warrior Robot character in his yellow armour";
      q(".options").remove();
      q(".viewer").replaceChildren(poster);
    }
    attachDetailsScrollbar();
    stop();
  };
  dlg.onclick = (e) => {
    if (e.target === dlg) {
      const r = dlg.getBoundingClientRect();
      if (
        e.clientX < r.left ||
        e.clientX > r.right ||
        e.clientY < r.top ||
        e.clientY > r.bottom
      )
        dlg.close();
    }
  };
}

// Keep native wheel, keyboard and touch scrolling on the dialog.
function attachDetailsScrollbar() {
  const rail = document.createElement("div");
  rail.className = "detailsRail";
  rail.setAttribute("aria-hidden", "true");
  const thumb = document.createElement("span");
  rail.append(thumb);
  dlg.append(rail);
  let travel = 0,
    range = 0;
  let drag: { id: number; y: number; top: number } | null = null;
  function update() {
    const position = Math.min(1, Math.max(0, dlg.scrollTop / (range || 1)));
    thumb.style.top = position * travel + "px";
  }
  function layout() {
    if (!dlg.open) return;
    const rect = dlg.getBoundingClientRect();
    const height = rect.height - 44;
    range = dlg.scrollHeight - dlg.clientHeight;
    rail.hidden = range <= 0 || height <= 38;
    if (rail.hidden) return;
    const length = Math.max(38, (height * dlg.clientHeight) / dlg.scrollHeight);
    travel = height - length;
    rail.style.top = rect.top + 22 + "px";
    rail.style.left = rect.right - (innerWidth <= 600 ? 17 : 22) + "px";
    rail.style.height = height + "px";
    thumb.style.height = length + "px";
    update();
  }
  rail.onpointerdown = (e) => {
    if (!e.isPrimary || e.button !== 0) return;
    e.preventDefault();
    rail.setPointerCapture(e.pointerId);
    const bounds = thumb.getBoundingClientRect();
    if (e.clientY < bounds.top || e.clientY > bounds.bottom)
      dlg.scrollTop +=
        (e.clientY < bounds.top ? -1 : 1) * dlg.clientHeight * 0.8;
    drag = { id: e.pointerId, y: e.clientY, top: dlg.scrollTop };
  };
  rail.onpointermove = (e) => {
    if (drag && drag.id === e.pointerId && travel > 0)
      dlg.scrollTop = drag.top + ((e.clientY - drag.y) * range) / travel;
  };
  rail.onlostpointercapture = () => {
    drag = null;
  };
  const observer = new ResizeObserver(layout);
  observer.observe(dlg);
  for (const child of dlg.children) if (child !== rail) observer.observe(child);
  dlg.addEventListener("scroll", update, { passive: true });
  window.addEventListener("resize", layout);
  dlg.addEventListener(
    "close",
    () => {
      observer.disconnect();
      window.removeEventListener("resize", layout);
      dlg.removeEventListener("scroll", update);
      rail.remove();
    },
    { once: true },
  );
  layout();
}

// Keep direct MP4 links available for new tabs and browsers without scripting.
function initDemoPlayer() {
  const player = document.createElement("dialog");
  player.className = "demoPlayer";
  player.setAttribute("aria-labelledby", "demoTitle");
  player.innerHTML = `
    <div class="row">
      <h2 id="demoTitle"></h2>
      <form method="dialog"><button class="close" aria-label="Close video" autofocus>×</button></form>
    </div>
    <video controls playsinline></video>
    <a target="_blank" rel="noopener" hidden>Open video in a new tab</a>`;
  document.body.append(player);
  const video = player.querySelector("video")!;
  const fallback = player.querySelector("a")!;
  video.onerror = () => {
    fallback.hidden = false;
  };
  player.onclose = () => {
    video.pause();
    video.removeAttribute("src");
    video.load();
  };
  player.onclick = (event) => {
    if (event.target !== player) return;
    const box = player.getBoundingClientRect();
    if (
      event.clientX < box.left ||
      event.clientX > box.right ||
      event.clientY < box.top ||
      event.clientY > box.bottom
    )
      player.close();
  };
  document.addEventListener("click", (event) => {
    if (
      !(event.target instanceof Element) ||
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    )
      return;
    const link = event.target.closest<HTMLAnchorElement>(
      '.links a[href$=".mp4"]',
    );
    if (!link) return;
    event.preventDefault();
    const name = link
      .closest("article,dialog")
      ?.querySelector("h2")?.textContent;
    player.querySelector("h2")!.textContent = name || "Project demo";
    fallback.hidden = true;
    fallback.href = video.src = link.href;
    player.showModal();
    video.play().catch(() => {
      if (player.open) fallback.hidden = false;
    });
  });
}
