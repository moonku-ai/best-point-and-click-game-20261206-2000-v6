// main.js — boots "Bioskop Terakhir": the state machine (title -> howto
// -> play <-> pause -> victory / timeout), the DOM HUD (objectives,
// inventory, dialogue, nav, timer), the walk-to-click loop, saving, and
// the ?shot= staging hook for screenshots.

import { CONFIG } from './config.js';
import { AudioEngine } from './audio.js';
import { Input, PendingAction } from './input.js';
import { Inventory, ITEM_DEFS } from './items.js';
import { World, objectiveList } from './world.js';
import { SCENES, SCENE_ORDER, SCENE_ENTRY_X, SCENE_FLOOR_Y } from './scenes.js';
import { Renderer } from './render.js';
import { applyShot } from './shots.js';
import { SPEAKERS } from './dialogue.js';

const $ = (id) => document.getElementById(id);

const world = new World();
const inventory = new Inventory();
const audio = new AudioEngine();
const pending = new PendingAction();

let screen = 'title'; // title | howto | play | pause | victory | timeout
let screenBeforePause = 'play';
let lastTime = 0;
let elapsed = 0;
let timeAccum = 0;

// ---- DOM setup ------------------------------------------------------------
const canvas = $('game');
canvas.width = CONFIG.width;
canvas.height = CONFIG.height;
const input = new Input(canvas);
const renderer = new Renderer(canvas);

function fmtTime(seconds) {
  const s = Math.max(0, Math.ceil(seconds));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
}

function showScreen(name) {
  screen = name;
  for (const s of ['title', 'howto', 'play', 'pause', 'victory', 'timeout']) {
    const el = $(`screen-${s}`);
    // 'play' has no screen div of its own — the HUD is the play screen.
    if (el) el.hidden = s !== name;
  }
  // The HUD only lives on the play screen.
  $('hud').hidden = name !== 'play';
  if (name === 'victory') fillVictory();
  if (name === 'timeout') $('timeout-score').textContent = `Skor: ${world.score}`;
}

// ---- HUD ------------------------------------------------------------------
function renderHUD() {
  $('hud-scene').textContent = SCENES[world.scene].title;
  $('hud-timer').textContent = `Tengah malam: ${fmtTime(world.timeLeft)}`;
  $('hud-score').textContent = `Skor ${world.score}`;
  $('hud-timer').classList.toggle('urgent', world.timeLeft < 120);

  // Objectives checklist.
  const list = $('objectives-list');
  const objs = objectiveList(world);
  if (list.childElementCount !== objs.length) {
    list.innerHTML = '';
    for (const o of objs) {
      const li = document.createElement('li');
      li.id = `obj-${o.id}`;
      list.appendChild(li);
    }
  }
  for (const o of objs) {
    const li = $(`obj-${o.id}`);
    li.textContent = `${o.done ? '✓' : '○'} ${o.label}`;
    li.className = o.done ? 'done' : '';
  }
  $('objectives-count').textContent = `${world.objectivesDoneCount()}/13 tujuan`;

  // Inventory strip.
  const strip = $('inventory-strip');
  strip.innerHTML = '';
  for (const id of inventory.items) {
    const def = ITEM_DEFS[id];
    const btn = document.createElement('button');
    btn.className = 'inv-item' + (inventory.selected === id ? ' selected' : '');
    btn.textContent = `${def.short}`;
    btn.title = def.name;
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      audio.unlock();
      onInventoryClick(id);
    });
    strip.appendChild(btn);
  }
  if (inventory.items.length === 0) {
    const empty = document.createElement('span');
    empty.className = 'inv-empty';
    empty.textContent = 'Tas kosong — klik benda di adegan untuk mengambilnya.';
    strip.appendChild(empty);
  }

  // Nav dots.
  const nav = $('nav-dots');
  nav.innerHTML = '';
  for (const sid of SCENE_ORDER) {
    const b = document.createElement('button');
    b.className = 'nav-dot' + (world.scene === sid ? ' current' : '');
    b.textContent = sid === world.scene ? '●' : '○';
    b.title = SCENES[sid].title;
    b.addEventListener('click', () => goScene(sid));
    nav.appendChild(b);
  }

  // Dialogue box.
  const line = world.currentLine;
  const box = $('dialogue-box');
  if (line) {
    box.hidden = false;
    const sp = SPEAKERS[line.who] || { name: line.who, color: '#f2e6c9' };
    $('dialogue-speaker').textContent = sp.name;
    $('dialogue-speaker').style.color = sp.color;
    $('dialogue-text').textContent = line.text;
    $('dialogue-next').textContent =
      world.dialogueIndex < world.dialogue.length - 1 ? 'Lanjut ▸' : 'Tutup ✕';
  } else {
    box.hidden = true;
  }
}

function toast(message, ms = 3500) {
  const el = $('toast');
  el.textContent = message;
  el.hidden = false;
  clearTimeout(toast._t);
  toast._t = setTimeout(() => { el.hidden = true; }, ms);
}

// ---- inventory clicks -----------------------------------------------------
function onInventoryClick(id) {
  if (!inventory.selected) {
    inventory.selected = id;
    audio.play('click');
    renderHUD();
    return;
  }
  if (inventory.selected === id) {
    inventory.selected = null;
    renderHUD();
    return;
  }
  const first = inventory.selected;
  const result = inventory.tryCombine(first, id);
  inventory.selected = null;
  if (result.ok) {
    // Completing a combine is a main objective.
    if (result.result === 'cleanBulb') world.completeObjective('clean-bulb');
    if (result.result === 'readyReel') world.completeObjective('ready-reel');
    audio.play('success');
    world.sayOne('nara', result.message);
  } else {
    audio.play('click');
    world.sayOne('nara', result.message);
  }
  renderHUD();
}

// ---- navigation -----------------------------------------------------------
function goScene(target) {
  if (screen !== 'play') return;
  if (target === world.scene) return;
  // The storage door is locked until Sinta's key opens it.
  if (target === 'storage' && !world.flags.storageOpen && !inventory.has('keyStorage')) {
    world.sayOne('nara', 'Gudang terkunci. Kuncinya dipegang Bu Sinta di lobi.');
    audio.play('click');
    renderHUD();
    return;
  }
  if (target === 'storage' && !world.flags.storageOpen) {
    world.flags.storageOpen = true;
    world.sayOne('nara', 'Kunci gudang berputar. Bau film tua menyambut dari dalam.');
  }
  world.scene = target;
  world.playerX = SCENE_ENTRY_X[target];
  pending.clear();
  audio.play('door');
  renderHUD();
}

// ---- victory --------------------------------------------------------------
function fillVictory() {
  const sheet = world.scoreSheet();
  $('victory-score').textContent = `Skor akhir: ${sheet.total}`;
  const rows = [];
  rows.push(`Tujuan utama: ${sheet.stepsCount}/13 — ${sheet.steps} poin`);
  for (const s of sheet.side) rows.push(`Side quest — ${s.label}: +${s.score}`);
  for (const l of sheet.lore) rows.push(`Lore — ${l.label}: +25`);
  rows.push(`Bonus waktu: +${sheet.timeBonus}`);
  $('victory-breakdown').innerHTML = rows.map((r) => `<li>${r}</li>`).join('');
}

// ---- hint -----------------------------------------------------------------
function showHint() {
  const next = objectiveList(world).find((o) => !o.done);
  if (!next) {
    toast('Semua tujuan selesai — tarik tuas proyektor!');
    return;
  }
  toast(`Tujuan berikutnya: ${next.label}`);
}

// ---- save / load ----------------------------------------------------------
function saveGame() {
  try {
    localStorage.setItem(CONFIG.saveKey, JSON.stringify({
      world: world.toJSON(),
      inventory: inventory.toJSON(),
    }));
    toast('Permainan tersimpan.');
  } catch {
    toast('Penyimpanan gagal — lanjutkan saja, tidak apa-apa.');
  }
}

function loadGame() {
  try {
    const raw = localStorage.getItem(CONFIG.saveKey);
    if (!raw) {
      toast('Belum ada simpanan.');
      return false;
    }
    const data = JSON.parse(raw);
    const w = World.fromJSON(data.world);
    Object.assign(world, w);
    const inv = Inventory.fromJSON(data.inventory || {});
    inventory.items = inv.items;
    inventory.selected = inv.selected;
    pending.clear();
    toast('Simpanan dimuat.');
    return true;
  } catch {
    toast('Simpanan rusak — mulai dari awal.');
    return false;
  }
}

// ---- the game loop ----------------------------------------------------------
function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(0.1, (now - lastTime) / 1000 || 0);
  lastTime = now;
  elapsed += dt;

  if (screen === 'play' && !world.flags.victory && !world.flags.timeOut) {
    // Midnight countdown.
    world.timeLeft -= dt;
    if (world.timeLeft <= 0) {
      world.timeLeft = 0;
      world.flags.timeOut = true;
      world.sayOne('nara', 'Tengah malam. Lampu Rex padam satu per satu... tapi ceritanya belum selesai. Coba lagi.');
      showScreen('timeout');
    }
  }

  // Walk-to-click: Nara walks toward the pending hotspot, then its action runs.
  let walking = false;
  if (screen === 'play' && pending.active && !world.currentLine) {
    const dx = pending.targetX - world.playerX;
    if (Math.abs(dx) > 24) {
      const step = Math.sign(dx) * CONFIG.walkSpeed * dt;
      world.playerX += step;
      world.walkDir = Math.sign(dx);
      walking = true;
    } else {
      const hotspot = pending.hotspot;
      const walkOnly = pending._walkOnly;
      pending.clear();
      pending._walkOnly = false;
      if (!walkOnly && hotspot && hotspot.action) {
        const result = world.doAction(hotspot.action, inventory);
        if (result.sound) audio.play(result.sound);
        if (world.flags.victory) {
          audio.play('success');
          setTimeout(() => showScreen('victory'), 1200);
        }
      }
    }
  }

  // Clicks: dialogue first, then hotspots, then empty floor (walk there).
  const click = input.takeClick();
  if (click && screen === 'play') {
    audio.unlock();
    if (world.currentLine) {
      world.advanceDialogue();
      audio.play('click');
    } else {
      const hotspots = world.visibleHotspots(SCENES[world.scene]);
      const hit = hotspots.find((h) =>
        click.x >= h.x && click.x <= h.x + h.w &&
        click.y >= h.y && click.y <= h.y + h.h);
      if (hit) {
        // A selected item given to an NPC beats the plain talk action.
        if (inventory.selected && hit.action.startsWith('talk:')) {
          const npc = hit.action.slice(5);
          const gave = world.giveTo(npc, inventory.selected, inventory);
          if (gave) {
            inventory.selected = null;
            audio.play(gave.sound);
            renderHUD();
          } else {
            pending.set(hit);
          }
        } else if (hit.action.startsWith('go:')) {
          goScene(hit.action.slice(3));
        } else {
          pending.set(hit);
        }
      } else {
        // Walk to the clicked floor point.
        pending.clear();
        pending.hotspot = null;
        pending.targetX = click.x;
        pending.hotspot = { x: click.x - 20, w: 40, action: null };
        pending._walkOnly = true;
      }
    }
  }
  // A walk-only pending target clears itself on arrival (handled above).

  if (screen === 'play') renderHUD();
  renderer.draw(world, input, elapsed, walking);
}

// ---- buttons --------------------------------------------------------------
$('btn-play').addEventListener('click', () => {
  audio.unlock();
  audio.startMusic();
  showScreen('play');
});
$('btn-howto').addEventListener('click', () => showScreen('howto'));
$('btn-howto-back').addEventListener('click', () => showScreen('title'));
$('btn-continue').addEventListener('click', () => {
  audio.unlock();
  audio.startMusic();
  if (loadGame()) showScreen('play');
});
$('btn-pause').addEventListener('click', () => {
  screenBeforePause = 'play';
  showScreen('pause');
});
$('btn-resume').addEventListener('click', () => showScreen('play'));
$('btn-restart').addEventListener('click', () => {
  const fresh = new World();
  Object.assign(world, fresh);
  inventory.items = [];
  inventory.selected = null;
  pending.clear();
  showScreen('play');
});
$('btn-quit').addEventListener('click', () => showScreen('title'));
$('btn-hint').addEventListener('click', showHint);
$('btn-save').addEventListener('click', saveGame);
$('btn-mute').addEventListener('click', () => {
  audio.unlock();
  audio.setMuted(!audio.muted);
  $('btn-mute').textContent = audio.muted ? '🔇 Suara: Mati' : '🔊 Suara: Nyala';
});
$('btn-victory-restart').addEventListener('click', () => {
  const fresh = new World();
  Object.assign(world, fresh);
  inventory.items = [];
  inventory.selected = null;
  pending.clear();
  showScreen('play');
});
$('btn-victory-title').addEventListener('click', () => showScreen('title'));
$('btn-timeout-retry').addEventListener('click', () => {
  const fresh = new World();
  Object.assign(world, fresh);
  inventory.items = [];
  inventory.selected = null;
  pending.clear();
  showScreen('play');
});
$('dialogue-next').addEventListener('click', () => {
  world.advanceDialogue();
  audio.play('click');
  renderHUD();
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' || e.key === 'p' || e.key === 'P') {
    if (screen === 'play') {
      screenBeforePause = 'play';
      showScreen('pause');
    } else if (screen === 'pause') {
      showScreen('play');
    }
  }
  if ((e.key === 'h' || e.key === 'H') && screen === 'play') showHint();
  if ((e.key === ' ' || e.key === 'Enter') && screen === 'play' && world.currentLine) {
    e.preventDefault();
    world.advanceDialogue();
    renderHUD();
  }
  if (e.key === 'm' || e.key === 'M') {
    audio.setMuted(!audio.muted);
    $('btn-mute').textContent = audio.muted ? '🔇 Suara: Mati' : '🔊 Suara: Nyala';
  }
});

document.addEventListener('visibilitychange', () => {
  if (document.hidden && screen === 'play') {
    screenBeforePause = 'play';
    showScreen('pause');
  }
});

// Debug handle for playtesting (harmless in the shipped game): the
// world, inventory, input and pending action, readable from the console.
window.__bioskop = { world, inventory, input, pending };

(function boot() {
  const params = new URLSearchParams(location.search);
  const shot = params.get('shot');
  const seed = Number(params.get('seed') || '1');
  if (shot) {
    // Screenshot mode: skip the title, stage the game, start playing.
    const mode = applyShot(world, inventory, shot);
    audio.unlock();
    if (mode === 'victory') showScreen('victory');
    else showScreen('play');
  } else {
    showScreen('title');
  }
  // Continue is only offered when a save exists.
  try {
    $('btn-continue').hidden = !localStorage.getItem(CONFIG.saveKey);
  } catch {
    $('btn-continue').hidden = true;
  }
  requestAnimationFrame(frame);
})();
