import data from "./test.json" with {type: "json"}
import { assertCanvas } from "./canvasValidation.js";
import type { Canvas, Node } from "./canvasValidation.js";

// Validate imported json data
const canvas: unknown = data;
assertCanvas(canvas);

// Types
type Point = {
  x: number;
  y: number;
};

enum Mode {
  Idle = "IDLE",
  DraggingNode = "DRAGGING_NODE",
}

// Helpers
function queryTypedElement<T extends HTMLElement>(
  parent: ParentNode,
  selector: string,
  ctor: {new (...args: any[]): T}): T {
    const el = parent.querySelector(selector);
    if (!el) throw new Error(`query for ${selector} returned no matching element`);
    if (!(el instanceof ctor)) throw new Error(`found ${selector} is not a ${ctor.name}`);
    return el;
}

// Initialize globals
let mode = Mode.Idle;
let selectedId: string | null = null;
let dragOffset: Point = {x: 0, y: 0};
const app = queryTypedElement(document, "#app", HTMLElement);

// Event handlers
function handlePointerDown(e: PointerEvent): void {
  const eventTarget = e.target;
  if (!(eventTarget instanceof HTMLElement)) {
    return;
  }
  // Start dragging nodes when pointerdown on their titles
  if (eventTarget.classList.contains("node-title")) {
    const nodeEl = eventTarget.parentElement;
    if (!nodeEl) throw new Error("Node title element has no parent element.");
    const nodeId = nodeEl.dataset.id;
    if (!nodeId) throw new Error("Node element has no id.");
    mode = Mode.DraggingNode;
    selectedId = nodeId;
    dragOffset.x = e.clientX - nodeEl.offsetLeft;
    dragOffset.y = e.clientY - nodeEl.offsetTop;
    eventTarget.style.cursor = "grabbing";
    const innerNodeEl = queryTypedElement(nodeEl, ".inner-node", HTMLElement);
    innerNodeEl.style.borderWidth = "3px";
    innerNodeEl.style.borderColor = "#000000";
  }
}

function handlePointerUp(e: PointerEvent): void {
  // Stop dragging the active node
  if (mode === Mode.DraggingNode) {
    const nodeEl = queryTypedElement(app, `.node[data-id="${selectedId}"]`, HTMLElement);
    const nodeTitleEl = queryTypedElement(nodeEl, ".node-title", HTMLElement);
    const innernodeEl = queryTypedElement(nodeEl, ".inner-node", HTMLElement);
    nodeTitleEl.style.cursor = "grab";
    innernodeEl.style.borderWidth = "2px";
    innernodeEl.style.borderColor = "#959595"
  }
  mode = Mode.Idle;
  selectedId = null;
}

function handlePointerMove(e: PointerEvent): void {
  switch (mode) {
    case Mode.Idle:
      return;
    case Mode.DraggingNode:
      const nodeEl = queryTypedElement(app, `.node[data-id="${selectedId}"]`, HTMLElement);
      nodeEl.style.left = `${e.clientX - dragOffset.x}px`;
      nodeEl.style.top = `${e.clientY - dragOffset.y}px`;
      break;
  }
}

app.addEventListener("pointerdown", (e) => handlePointerDown(e));
app.addEventListener("pointerup", (e) => handlePointerUp(e));
app.addEventListener("pointermove", (e) => handlePointerMove(e));

function instantiate(canvas: Canvas) {
  // Create each node
  for (const node of canvas.nodes) {
    const nodeEl = createNodeEl(node);
    app.appendChild(nodeEl);
  }
}

function createNodeEl(node: Node): HTMLElement {
  const nodeEl = document.createElement("div");
  const title = document.createElement("div");
  title.innerHTML = node.id;
  title.className = "node-title";
  title.style.fontSize = "0.9rem";
  title.style.marginBottom = "5px";
  title.style.userSelect = "none";
  title.style.cursor = "grab";
  const innernode = document.createElement("div");
  innernode.className = "inner-node";
  nodeEl.appendChild(title);
  nodeEl.appendChild(innernode);
  nodeEl.className = "node";
  nodeEl.dataset.id = node.id;
  nodeEl.style.position = "absolute";
  nodeEl.style.left = `${node.x}px`;
  nodeEl.style.top = `${node.y}px`;
  innernode.style.width = `${node.width}px`;
  innernode.style.height = `${node.height}px`;
  innernode.style.backgroundColor = "#fff";
  innernode.style.border = "2px solid #959595";
  innernode.style.borderRadius = "10px";
  nodeEl.style.fontFamily = "system-ui, sans-serif";
  innernode.style.padding = "10px";
  switch(node.type) {
    case "text":
      innernode.contentEditable = "true";
      innernode.innerHTML = node.text;
      break;
  }
  return nodeEl;
}

instantiate(canvas);