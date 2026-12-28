import { q } from "./dom";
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
  function pick(i: number) {
    const node = document.createElement("img");
    node.alt = alts[i];
    node.src = `./${folder}/${i + 1}.png`;
    viewer.replaceChildren(node);
    Array.from(opts.children).forEach((b, j) =>
      b.setAttribute("aria-pressed", String(i === j)),
    );
  }
  names.forEach((n, i) => {
    const b = document.createElement("button");
    b.textContent = n;
    b.onclick = () => pick(i);
    opts.append(b);
  });
  pick(0);
}
export function initDialogs(stop: () => void) {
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
