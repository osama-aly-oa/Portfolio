import { clamp } from "./dom";

export function initPageScrollbar() {
  const rail = document.createElement("div");
  const thumb = document.createElement("span");
  rail.id = "pageRail";
  rail.setAttribute("aria-hidden", "true");
  rail.append(thumb);
  document.body.append(rail);
  const lightSections = Array.from(document.querySelectorAll(".paper, .outro"));
  let range = 0,
    travel = 0,
    frame = 0;
  let drag: { id: number; offset: number } | null = null;

  function update() {
    frame = 0;
    const viewport = document.documentElement.clientHeight;
    const full = document.documentElement.scrollHeight;
    const height = rail.clientHeight;
    range = full - viewport;
    if (!height || range <= 0) {
      thumb.hidden = true;
      travel = 0;
      return;
    }
    const length = Math.min(height, Math.max(44, (height * viewport) / full));
    travel = height - length;
    const top = clamp(scrollY / range) * travel;
    const center = rail.getBoundingClientRect().top + top + length / 2;
    const light = lightSections.some((section) => {
      const rect = section.getBoundingClientRect();
      return rect.top <= center && rect.bottom >= center;
    });
    thumb.hidden = false;
    thumb.style.height = length + "px";
    thumb.style.transform = "translateY(" + top + "px)";
    rail.classList.toggle("light", light);
  }

  function seek(y: number) {
    if (!drag || !travel) return;
    const top = y - rail.getBoundingClientRect().top - drag.offset;
    window.scrollTo({ top: clamp(top / travel) * range, behavior: "instant" });
  }
  rail.onpointerdown = (event) => {
    if (event.button !== 0 || !event.isPrimary || !travel) return;
    event.preventDefault();
    rail.setPointerCapture(event.pointerId);
    const rect = thumb.getBoundingClientRect();
    const y = event.clientY;
    drag = {
      id: event.pointerId,
      offset:
        y >= rect.top && y <= rect.bottom ? y - rect.top : rect.height / 2,
    };
    seek(y);
  };
  rail.onpointermove = (event) => {
    if (drag?.id === event.pointerId) seek(event.clientY);
  };
  rail.onlostpointercapture = () => {
    drag = null;
  };
  function schedule() {
    if (!frame) frame = requestAnimationFrame(update);
  }
  window.addEventListener("scroll", schedule, { passive: true });
  window.addEventListener("resize", schedule);
  new ResizeObserver(schedule).observe(document.body);
  update();
}
