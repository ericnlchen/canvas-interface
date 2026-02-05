import data from "./test.json" with {type: "json"}
import { assertCanvas } from "./canvasValidation.js";
import type { Canvas, Node } from "./canvasValidation.js";
import { Mode, queryTypedElement, clamp } from "./util.js"
import type {Vec2} from "./util.js"
import { Camera2D } from "./camera.js";

// Validate imported json data
const canvas: unknown = data;
assertCanvas(canvas);

// Initialize state globals
let mode = Mode.Idle;
let selectedId: string | null = null;
let dragOffset: Vec2 = {x: 0, y: 0};
let panOffset: Vec2 = {x: 0, y: 0};
const app = queryTypedElement(document, "#app", HTMLElement);
const world = queryTypedElement(app, "#world", HTMLElement);
const camera = new Camera2D(world);
camera.apply();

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
    const nodeElBBOX = nodeEl.getBoundingClientRect();
    dragOffset.x = e.clientX - nodeElBBOX.left;
    dragOffset.y = e.clientY - nodeElBBOX.top;
    eventTarget.style.cursor = "grabbing";
    const innerNodeEl = queryTypedElement(nodeEl, ".inner-node", HTMLElement);
    innerNodeEl.style.borderWidth = "3px";
    innerNodeEl.style.borderColor = "#000000";
  }
  else {
    mode = Mode.Panning;
    camera.startPan();
    panOffset.x = e.clientX;
    panOffset.y = e.clientY;
    app.style.cursor = "grabbing";
  }
}

function handlePointerUp(e: PointerEvent): void {
  // Stop dragging the active node
  switch(mode) {
    case Mode.DraggingNode:
      const nodeEl = queryTypedElement(world, `.node[data-id="${selectedId}"]`, HTMLElement);
      const nodeTitleEl = queryTypedElement(nodeEl, ".node-title", HTMLElement);
      const innernodeEl = queryTypedElement(nodeEl, ".inner-node", HTMLElement);
      nodeTitleEl.style.cursor = "grab";
      innernodeEl.style.borderWidth = "2px";
      innernodeEl.style.borderColor = "#959595"
      break;
    case Mode.Panning:
      app.style.cursor = "auto";
      break;
  }
  mode = Mode.Idle;
  selectedId = null;
}

function handlePointerMove(e: PointerEvent): void {
  switch (mode) {
    case Mode.Idle:
      return;
    case Mode.DraggingNode:
      const nodeEl = queryTypedElement(world, `.node[data-id="${selectedId}"]`, HTMLElement);
      const newNodePosScreen = {
        x: e.clientX - dragOffset.x,
        y: e.clientY - dragOffset.y
      };
      const newNodePosWorld = camera.screenToWorld(newNodePosScreen);
      nodeEl.style.left = `${newNodePosWorld.x}px`;
      nodeEl.style.top = `${newNodePosWorld.y}px`;
      break;
    case Mode.Panning:
      camera.pan({
        x: e.clientX - panOffset.x,
        y: e.clientY - panOffset.y
      });
      break;
  }
}

function handleWheel(e: WheelEvent): void {
  e.preventDefault();
  if (e.ctrlKey) {
    const zoomFactor = wheelDeltaToZoomFactor(e);
    camera.zoomAtPoint({x: e.clientX, y: e.clientY}, zoomFactor);
  }
}

function wheelDeltaToZoomFactor(e: WheelEvent) {
  const intensity = 0.008
  let delta = e.deltaY;
  if (e.deltaMode === 1) delta *= 16;
  else if (e.deltaMode === 2) delta *= 800;
  // delta = Math.max(-maxStep, Math.min(maxStep, delta));
  return Math.exp(-delta * intensity);
}

app.addEventListener("pointerdown", (e) => handlePointerDown(e));
app.addEventListener("pointerup", (e) => handlePointerUp(e));
app.addEventListener("pointermove", (e) => handlePointerMove(e));
app.addEventListener("wheel", (e) => handleWheel(e));

// Create the nodes and edges on the canvas
function instantiate(canvas: Canvas) {
  for (const node of canvas.nodes) {
    const nodeEl = createNodeEl(node);
    world.appendChild(nodeEl);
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
    case "model":
      break;
  }
  return nodeEl;
}

instantiate(canvas);