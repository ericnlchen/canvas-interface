
// Types
export type Canvas = {
  nodes: Node[];
  edges: Edge[];
};
export type Node = TextNode | ModelNode;
type Edge = {
  id: string;
  fromNode: string;
  fromSide: Side;
  fromEnd: End;
  toNode: string;
  toSide: Side;
  toEnd: End;
};
type Side = "left" | "right" | "top" | "bottom";
type End = "none" | "arrow";
type NodeBase = {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
  type: string;
};
type TextNode = NodeBase & {
  type: "text";
  text: string;
};
type ModelNode = NodeBase & {
  type: "model";
};

function assert(condition: any, msg?: string): asserts condition {
  if (!condition) {
    throw new Error(msg);
  }
}

// Validation
export function assertCanvas(v: unknown): asserts v is Canvas {
  assertRecord(v, "Canvas JSON is not a Record");
  assert(Array.isArray(v.nodes), "Canvas nodes is not an Array");
  assert(Array.isArray(v.edges), "Canvas edges is not an Array");
  // Validate each node
  for (let i = 0; i < v.nodes.length; i++) {
    const node = v.nodes[i];
    assertNode(node, `Canvas node ${i} is invalid`);
  }
  // Validate each edge
  for (let i = 0; i < v.edges.length; i++) {
    const edge = v.edges[i];
    assertEdge(edge, `Canvas edge ${i} is invalid`);
  }
}

function assertRecord(v: unknown, msg?: string): asserts v is Record<string, unknown> {
  if (typeof v !== "object" || v === null) {
    throw new Error(msg);
  }
}

function assertNode(v: unknown, msg?: string): asserts v is Node {
  assertRecord(v, msg);
  assertHasNodeBaseFields(v, msg);
  switch (v.type) {
    case "text":
      assert(typeof v.text === "string", msg);
      break;
    case "model":
      // TODO
      break;
    default:
      throw new Error(`${msg}: Unknown node type ${v.type}.`);
      break;
  }
}

function assertHasNodeBaseFields(v: Record<string, unknown>, msg?: string): asserts v is Record<string, unknown> & NodeBase {
  assert(typeof v.id === "string", `${msg}: id.`);
  assert(typeof v.x === "number", `${msg}: x.`);
  assert(typeof v.y === "number", `${msg}: y.`);
  assert(typeof v.width === "number", `${msg}: width.`);
  assert(typeof v.height === "number", `${msg}: height.`);
}

function assertEdge(v: unknown, msg?: string): asserts v is Edge {
  assertRecord(v, msg);
  assert(typeof v.id === "string", `${msg}: id.`);
  assert(typeof v.fromNode === "string", `${msg}: fromNode.`);
  assertSide(v.fromSide, `${msg}: fromSide.`);
  assertEnd(v.fromEnd, `${msg}: fromEnd.`);
  assert(typeof v.toNode === "string", `${msg}: toNode.`);
  assertSide(v.toSide, `${msg}: toSide.`);
  assertEnd(v.toEnd, `${msg}: toEnd.`);
}

function assertSide(v: unknown, msg?: string): asserts v is Side {
  assert(
    v === "left" ||
    v === "right" ||
    v === "top" ||
    v === "bottom",
    `${msg}: Invalid side value.`);
}

function assertEnd(v: unknown, msg?: string): asserts v is End {
  assert(
    v === "none" ||
    v === "arrow",
    `${msg}: Invalid end value.`);
}