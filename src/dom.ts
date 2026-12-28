export function q<T extends Element = HTMLElement>(selector: string) {
  const node = document.querySelector<T>(selector);
  if (!node) throw new Error("Missing element " + selector);
  return node;
}
export const reduce = matchMedia("(prefers-reduced-motion: reduce)");
export const clamp = (x: number) => Math.max(0, Math.min(1, x));
export const ease = (x: number) => x * x * (3 - 2 * x);
