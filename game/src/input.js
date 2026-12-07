// input.js — mouse + touch input, normalised into one state object.
// Event handlers only write into the state; the game loop reads it.
// Clicking a hotspot makes Nara walk to it first (walk-to-click); the
// hotspot's action runs once she is close enough.

import { CONFIG } from './config.js';

export class Input {
  constructor(canvas) {
    this.canvas = canvas;
    this.mouse = { x: 0, y: 0, inside: false };
    this.clicked = null; // {x, y} in canvas coords, consumed by the loop
    this.lastClick = null; // last click, kept for debugging
    this.hovered = null; // hotspot the cursor is over right now
    this._bind();
  }

  _bind() {
    const toCanvas = (clientX, clientY) => {
      const rect = this.canvas.getBoundingClientRect();
      return {
        x: ((clientX - rect.left) / rect.width) * CONFIG.width,
        y: ((clientY - rect.top) / rect.height) * CONFIG.height,
      };
    };
    this.canvas.addEventListener('mousemove', (e) => {
      const p = toCanvas(e.clientX, e.clientY);
      this.mouse.x = p.x;
      this.mouse.y = p.y;
      this.mouse.inside = true;
    });
    this.canvas.addEventListener('mouseleave', () => {
      this.mouse.inside = false;
      this.hovered = null;
    });
    this.canvas.addEventListener('click', (e) => {
      this.clicked = toCanvas(e.clientX, e.clientY);
      this.lastClick = { ...this.clicked, at: Date.now() };
    });
    this.canvas.addEventListener('touchstart', (e) => {
      e.preventDefault();
      const t = e.changedTouches[0];
      const p = toCanvas(t.clientX, t.clientY);
      this.mouse.x = p.x;
      this.mouse.y = p.y;
      this.clicked = p;
    }, { passive: false });
  }

  // The loop calls this once per frame; it returns and clears the click.
  takeClick() {
    const c = this.clicked;
    this.clicked = null;
    return c;
  }
}

// A pending use: Nara is walking toward a hotspot and will run its action
// when she arrives. One pending action at a time; a new click replaces it.
export class PendingAction {
  constructor() {
    this.hotspot = null;
    this.targetX = 0;
  }

  set(hotspot) {
    this.hotspot = hotspot;
    this.targetX = hotspot.x + hotspot.w / 2;
  }

  clear() {
    this.hotspot = null;
  }

  get active() {
    return this.hotspot !== null;
  }
}
