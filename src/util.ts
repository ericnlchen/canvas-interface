// Types
export type Vec2 = {
  x: number;
  y: number;
};

export enum Mode {
  Idle = "IDLE",
  DraggingNode = "DRAGGING_NODE",
  Panning = "PANNING"
}

// Helpers
export function queryTypedElement<T extends HTMLElement>(
  parent: ParentNode,
  selector: string,
  ctor: {new (...args: any[]): T}): T {
    const el = parent.querySelector(selector);
    if (!el) throw new Error(`query for ${selector} returned no matching element`);
    if (!(el instanceof ctor)) throw new Error(`found ${selector} is not a ${ctor.name}`);
    return el;
}

export function clamp(v: number, lo: number, hi: number) {
  return Math.max(lo, Math.min(hi, v));
}