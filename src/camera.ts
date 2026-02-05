import { clamp } from "./util.js";
import type { Vec2 } from "./util.js";

export class Camera2D {
    tx = 0;
    ty = 0;
    lastTx = 0;
    lastTy = 0;
    scale = 1;
    minScale = 0.1;
    maxScale = 8;

    constructor(private worldEl: HTMLElement) {
        this.worldEl.style.transformOrigin = "0 0";
    }

    apply() {
        this.worldEl.style.transform = `translate(${this.tx}px, ${this.ty}px) scale(${this.scale})`;
    }

    screenToWorld(p: Vec2): Vec2 {
        return {
            x: (p.x - this.tx) / this.scale,
            y: (p.y - this.ty) / this.scale
        };
    }

    worldToScreen(p: Vec2): Vec2 {
        return {
            x: p.x * this.scale + this.tx,
            y: p.y * this.scale + this.ty
        };
    }

    startPan() {
        this.lastTx = this.tx;
        this.lastTy = this.ty;
    }

    pan(d: Vec2) {
        this.tx = this.lastTx + d.x;
        this.ty = this.lastTy + d.y;
        this.apply();
    }

    zoomAtPoint(screenPoint: Vec2, zoomFactor: number) {
        const worldPoint = this.screenToWorld(screenPoint);
        let newScale = this.scale * zoomFactor;
        newScale = Math.max(this.minScale, Math.min(this.maxScale, newScale));
        this.scale = newScale;

        this.tx = screenPoint.x - worldPoint.x * this.scale;
        this.ty = screenPoint.y - worldPoint.y * this.scale;

        this.apply();
    }
}