// tests/playthrough.mjs — drives world.js + items.js through the full
// 13-step chain in Node (no browser, no DOM) and asserts the win.
// Run: node tests/playthrough.mjs
import { World } from '../game/src/world.js';
import { Inventory } from '../game/src/items.js';
import { CONFIG } from '../game/src/config.js';

let passed = 0;
let failed = 0;
function check(name, cond) {
  if (cond) { passed++; console.log(`  PASS ${name}`); }
  else { failed++; console.log(`  FAIL ${name}`); }
}

const world = new World();
const inv = new Inventory();

// Negative cases first: the game must refuse, not silently accept.
console.log('Negative cases:');
check('storage locked without key', (() => {
  const r = world.doAction('go:storage', inv);
  return world.scene !== 'storage' && world.currentLine !== null;
})());
check('safe refuses without poster', (() => {
  world.scene = 'archive';
  world.doAction('open-safe', inv);
  return !world.flags.safeOpen;
})());
check('wrong combine refused', (() => {
  inv.add('bulb'); inv.add('reel');
  const r = inv.tryCombine('bulb', 'reel');
  return !r.ok && inv.has('bulb') && inv.has('reel');
})());
check('projector panel locked without wrench', (() => {
  world.scene = 'projector';
  world.doAction('projector', inv);
  return !world.flags.panelOpen;
})());

// The full chain, in story order.
console.log('Full chain:');
world.doAction('talk:darma', inv);
check('step 1 talk-darma', world.objectivesDone.has('talk-darma'));
world.scene = 'lobby';
world.doAction('talk:sinta', inv);
check('step 2 ask-sinta', world.objectivesDone.has('ask-sinta'));
world.scene = 'studio';
world.doAction('find-glasses', inv);
check('glasses picked up', inv.has('glasses'));
world.scene = 'lobby';
world.giveTo('sinta', 'glasses', inv);
check('step 3 glasses -> key', world.objectivesDone.has('glasses') && inv.has('keyStorage'));
world.doAction('go:storage', inv);
check('storage opens with key', world.scene === 'storage' && world.flags.storageOpen);
world.doAction('take-reel', inv);
check('step 4 storage-loot', world.objectivesDone.has('storage-loot') && inv.has('reel'));
world.doAction('take-bulb', inv);
world.doAction('take-milk', inv);
check('bulb + milk taken', inv.has('bulb') && inv.has('milk'));
world.scene = 'archive';
world.doAction('open-desk', inv);
check('watch found', inv.has('watch'));
world.scene = 'projector';
world.giveTo('darma', 'watch', inv);
check('step 5 watch -> tape', world.objectivesDone.has('watch') && inv.has('tape'));
world.scene = 'lobby';
world.doAction('read-poster', inv);
world.doAction('read-photo', inv);
check('lore poster + photo', world.loreDone.has('poster-1938') && world.loreDone.has('photo'));
world.scene = 'archive';
world.doAction('read-letter', inv);
world.doAction('open-safe', inv);
check('step 6 safe -> oil + wrench', world.objectivesDone.has('safe') && inv.has('oil') && inv.has('wrench'));
check('lore first-ticket', world.loreDone.has('first-ticket'));
world.scene = 'lobby';
world.doAction('counter', inv); // candy first
world.doAction('counter', inv); // cloth second
check('candy + cloth from counter', inv.has('candy') && inv.has('cloth'));
world.scene = 'studio';
world.giveTo('dimas', 'candy', inv);
check('side candy', world.sideDone.has('candy'));
// Combines.
let r = inv.tryCombine('bulb', 'cloth');
check('step 7 clean-bulb', r.ok && inv.has('cleanBulb'));
world.completeObjective('clean-bulb');
r = inv.tryCombine('reel', 'tape');
check('step 8 ready-reel', r.ok && inv.has('readyReel'));
world.completeObjective('ready-reel');
// The cat.
world.scene = 'lobby';
world.doAction('talk:moli', inv);
check('step 9 cat fed -> fuse objective', world.flags.catFed && world.objectivesDone.has('cat-fuse'));
world.scene = 'boiler';
world.doAction('find-fuse', inv);
check('fuse found', inv.has('fuse'));
world.doAction('generator', inv);
check('fuse installed by generator action', world.flags.fuseIn);
world.doAction('generator', inv);
check('step 10 generator on', world.flags.generatorOn && world.objectivesDone.has('generator'));
// The projector sequence.
world.scene = 'projector';
world.doAction('projector', inv); // panel with wrench
check('panel opens with wrench', world.flags.panelOpen && !inv.has('wrench'));
world.doAction('projector', inv); // bulb in
check('step 11 bulb-in', world.flags.bulbIn && world.objectivesDone.has('bulb-in'));
world.doAction('projector', inv); // reel in
check('step 12 reel-in', world.flags.reelIn && world.objectivesDone.has('reel-in'));
world.doAction('projector', inv); // oil
check('step 13 screen-it (oiled)', world.flags.oiled && world.objectivesDone.has('screen-it'));
const lever = world.doAction('pull-lever', inv);
check('victory on lever pull', world.flags.victory && world.scene === 'studio');

// Score: 13 steps x 75 = 975, sides 175, lore 100, time bonus on full time.
const expectedMax = 13 * CONFIG.stepScore + 175 + 100 + CONFIG.timeBonusMax;
check(`max score ${expectedMax} (time bonus full)`, world.score === expectedMax);
check('13/13 objectives', world.objectivesDone.size === 13);
check('3/3 side quests', world.sideDone.size === 3);
check('4/4 lore', world.loreDone.size === 4);

// Save/load round-trip keeps the win.
const saved = JSON.stringify({ world: world.toJSON(), inventory: inv.toJSON() });
const restored = World.fromJSON(JSON.parse(saved).world);
check('save/load keeps victory + score', restored.flags.victory && restored.score === world.score);
check('save/load keeps objectives', restored.objectivesDone.size === 13);

// NPC memory: Darma reached stage 3+ before the win, Sinta stage 1+.
check('Darma remembers (stage seen >= 2)', world.npcStageSeen.darma >= 2 || world.npcStage('darma') === 4);
check('Sinta remembers (stage seen >= 1)', world.npcStageSeen.sinta >= 1);

console.log(`\n${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
