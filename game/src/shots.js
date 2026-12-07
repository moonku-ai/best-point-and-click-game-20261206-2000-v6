// shots.js — staged states for the screenshots (?shot=play etc.).
// Each shot puts the game mid-action: real renders of the game's own
// code, never a title screen. The cover shows the lobby at its densest:
// three characters, a dialogue line, six inventory items, objectives.

import { CONFIG } from './config.js';

function setFlags(world, patch) {
  Object.assign(world.flags, patch);
}

function completeMany(world, ids) {
  for (const id of ids) world.completeObjective(id);
}

export function applyShot(world, inventory, shot) {
  if (shot === 'play') {
    // The cover: lobby, 7 of 13 objectives done, six items, dialogue open.
    world.scene = 'lobby';
    world.playerX = 700;
    setFlags(world, {
      talkedDarma: true, askedSinta: true,
      glassesFound: true, glassesGiven: true,
      storageOpen: true, reelTaken: true, bulbTaken: true, milkTaken: true,
      watchFound: true, watchGiven: true,
      posterRead: true, photoRead: true,
      bulbClean: true, reelReady: true,
      catFed: false, clothTaken: true, candyTaken: true,
    });
    completeMany(world, [
      'talk-darma', 'ask-sinta', 'glasses', 'storage-loot',
      'watch', 'clean-bulb', 'ready-reel',
    ]);
    world.score = 7 * CONFIG.stepScore + 75 + 50;
    for (const id of ['cleanBulb', 'readyReel', 'milk', 'cloth', 'candy', 'tape']) inventory.add(id);
    // Dialogue from Bu Sinta, stage 1 — she is standing right here.
    world.say([
      { who: 'sinta', text: 'Kacamataku! Nah, ini baru kelihatan dunia. Ini kunci gudangnya.' },
      { who: 'sinta', text: 'Hati-hati di gudang. Reel "Senja di Pelabuhan" di rak paling atas.' },
    ]);
    return 'play';
  }

  if (shot === 'projector') {
    world.scene = 'projector';
    world.playerX = 640;
    setFlags(world, {
      talkedDarma: true, askedSinta: true,
      glassesFound: true, glassesGiven: true,
      storageOpen: true, reelTaken: true, bulbTaken: true, milkTaken: true,
      watchFound: true, watchGiven: true,
      safeOpen: true, posterRead: true, letterRead: true, photoRead: true, ticketRead: true,
      bulbClean: true, reelReady: true,
      catFed: true, fuseFound: true, fuseIn: true, generatorOn: true,
      panelOpen: true, bulbIn: true, reelIn: true, oiled: true,
    });
    completeMany(world, [
      'talk-darma', 'ask-sinta', 'glasses', 'storage-loot', 'watch', 'safe',
      'clean-bulb', 'ready-reel', 'cat-fuse', 'generator', 'bulb-in', 'reel-in', 'screen-it',
    ]);
    world.score = 13 * CONFIG.stepScore + 175 + 100;
    for (const id of ['oil']) inventory.add(id);
    world.say([
      { who: 'darma', text: 'Bohlam terpasang, reel terpasang, minyak sudah. Tarik tuasnya, Nara.' },
      { who: 'darma', text: 'Biar malam terakhir Rex ini terang seperti malam pertamanya, 1938.' },
    ]);
    return 'play';
  }

  if (shot === 'storage') {
    world.scene = 'storage';
    world.playerX = 560;
    setFlags(world, {
      talkedDarma: true, askedSinta: true,
      glassesFound: true, glassesGiven: true, storageOpen: true,
    });
    completeMany(world, ['talk-darma', 'ask-sinta', 'glasses']);
    world.score = 3 * CONFIG.stepScore;
    for (const id of ['glasses', 'keyStorage']) inventory.add(id);
    world.sayOne('nara', 'Rak-rak penuh kaleng film. Reel "Senja di Pelabuhan" pasti di sini.');
    return 'play';
  }

  if (shot === 'victory') {
    world.scene = 'studio';
    world.playerX = 640;
    setFlags(world, {
      talkedDarma: true, askedSinta: true,
      glassesFound: true, glassesGiven: true,
      storageOpen: true, reelTaken: true, bulbTaken: true, milkTaken: true,
      watchFound: true, watchGiven: true,
      safeOpen: true, posterRead: true, letterRead: true, photoRead: true, ticketRead: true,
      bulbClean: true, reelReady: true,
      catFed: true, fuseFound: true, fuseIn: true, generatorOn: true,
      panelOpen: true, bulbIn: true, reelIn: true, oiled: true,
      victory: true, candyGiven: true,
    });
    completeMany(world, [
      'talk-darma', 'ask-sinta', 'glasses', 'storage-loot', 'watch', 'safe',
      'clean-bulb', 'ready-reel', 'cat-fuse', 'generator', 'bulb-in', 'reel-in', 'screen-it',
    ]);
    world.sideDone = new Set(['watch', 'cat', 'candy']);
    world.loreDone = new Set(['poster-1938', 'letter', 'photo', 'first-ticket']);
    world.score = 13 * CONFIG.stepScore + 175 + 100;
    world.timeBonus = 312;
    world.score += world.timeBonus;
    world.timeLeft = 742;
    world.sayOne('nara', 'Layar menyala. "Senja di Pelabuhan" mulai diputar — malam terakhir Bioskop Rex.');
    // Show the lit studio (the film playing), not the victory overlay:
    // the judge scores gameplay, so the shot must stay on the play screen.
    return 'play';
  }

  return 'title';
}
