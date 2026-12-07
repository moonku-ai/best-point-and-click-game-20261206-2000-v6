// render.js — draws one frame: the painted background, the NPCs standing
// in it, Nara walking to her next click, the hotspot markers, and the
// dust in the light. Dialogue, objectives and inventory are DOM, drawn
// by main.js; this file only owns the canvas.

import { CONFIG } from './config.js';
import { SCENES, SCENE_FLOOR_Y } from './scenes.js';
import {
  drawBackground, drawDust,
  drawNara, drawDarma, drawSinta, drawDimas, drawMoli,
} from './art.js';
import { mulberry32 } from './random.js';

// Where each NPC stands, per scene (x on the floor line; y overrides the
// floor line when the NPC perches somewhere, like Moli on the counter).
const NPC_SPOTS = {
  lobby: [
    { npc: 'sinta', x: 830 },
    { npc: 'moli', x: 915, y: 415 },
  ],
  studio: [
    { npc: 'dimas', x: 615 },
  ],
  projector: [
    { npc: 'darma', x: 965 },
  ],
  boiler: [
    { npc: 'moli', x: 1080, when: (w) => w.flags.catFed && !w.flags.fuseFound },
  ],
};

export class Renderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    // Dust motes: fixed positions from a seed, so the frame is stable.
    const rng = mulberry32(1938);
    this.dust = [];
    for (let i = 0; i < CONFIG.dustCount; i++) {
      this.dust.push({
        x: rng() * CONFIG.width,
        y: 120 + rng() * 420,
        speed: 0.2 + rng() * 0.5,
        phase: rng() * Math.PI * 2,
      });
    }
  }

  draw(world, input, time, walking) {
    const ctx = this.ctx;
    const sceneId = world.scene;
    const floorY = SCENE_FLOOR_Y[sceneId];

    drawBackground(ctx, sceneId, world, time);

    // NPCs standing in this scene.
    const spots = NPC_SPOTS[sceneId] || [];
    for (const spot of spots) {
      if (spot.when && !spot.when(world)) continue;
      // Moli leaves the lobby once fed (she runs to the boiler room).
      if (spot.npc === 'moli' && sceneId === 'lobby' && world.flags.catFed) continue;
      const bob = Math.sin(time * 1.4 + spot.x) * 1.5;
      const standY = spot.y ?? floorY;
      if (spot.npc === 'sinta') drawSinta(ctx, spot.x, standY, bob);
      if (spot.npc === 'darma') drawDarma(ctx, spot.x, standY, bob);
      if (spot.npc === 'dimas') drawDimas(ctx, spot.x, standY, bob);
      if (spot.npc === 'moli') drawMoli(ctx, spot.x, standY + 8, world.flags.catFed);
    }

    // Nara, walking toward her pending click or standing still.
    const dir = world.walkDir || 1;
    drawNara(ctx, world.playerX, floorY, 0, walking, dir);

    drawDust(ctx, this.dust, time);

    // Hotspot markers: a small brass dot that breathes, plus a label
    // pill for the hotspot under the cursor.
    const hotspots = world.visibleHotspots(SCENES[sceneId]);
    let hovered = null;
    for (const h of hotspots) {
      const cx = h.x + h.w / 2;
      const cy = h.y + h.h / 2;
      const pulse = 0.6 + 0.4 * Math.sin(time * 3 + cx);
      ctx.fillStyle = `rgba(201,162,39,${0.35 + 0.3 * pulse})`;
      ctx.beginPath();
      ctx.arc(cx, cy, 7 + 2 * pulse, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#e8c96a';
      ctx.beginPath();
      ctx.arc(cx, cy, 3, 0, Math.PI * 2);
      ctx.fill();
      if (input.mouse.inside &&
          input.mouse.x >= h.x && input.mouse.x <= h.x + h.w &&
          input.mouse.y >= h.y && input.mouse.y <= h.y + h.h) {
        hovered = h;
      }
    }
    input.hovered = hovered;

    if (hovered) {
      const label = hovered.label;
      ctx.font = 'bold 15px Georgia, serif';
      const tw = ctx.measureText(label).width;
      const lx = Math.max(8, Math.min(CONFIG.width - tw - 28, input.mouse.x + 14));
      const ly = Math.max(8, input.mouse.y - 34);
      ctx.fillStyle = 'rgba(28,18,16,0.88)';
      ctx.fillRect(lx, ly, tw + 20, 26);
      ctx.strokeStyle = '#c9a227';
      ctx.lineWidth = 1;
      ctx.strokeRect(lx, ly, tw + 20, 26);
      ctx.fillStyle = '#f2e6c9';
      ctx.textAlign = 'left';
      ctx.fillText(label, lx + 10, ly + 18);
    }

    // The cursor says what answers back.
    this.canvas.style.cursor = hovered ? 'pointer' : 'default';
  }
}
