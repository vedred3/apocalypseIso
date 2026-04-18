export function requireCanvas(): HTMLCanvasElement {
  const el = document.querySelector<HTMLCanvasElement>("#world");
  if (!el) throw new Error("Missing #world canvas");
  return el;
}

export function requireContext(c: HTMLCanvasElement): CanvasRenderingContext2D {
  const c2d = c.getContext("2d");
  if (!c2d) throw new Error("2D context unavailable");
  return c2d;
}
