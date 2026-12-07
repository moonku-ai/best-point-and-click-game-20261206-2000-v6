// world.js — the story state of "Bioskop Terakhir": flags, objectives,
// the 13-step chain, the three side quests, the four lore items, scoring,
// and save/load. Pure logic: no DOM, no canvas, so the same file drives
// both the browser game and the Node playthrough test.

import { CONFIG, OBJECTIVES, SIDE_QUESTS, LORE_ITEMS } from './config.js';
import { DIALOGUE, EVENT_LINES } from './dialogue.js';

// Hotspot condition keys (from scenes.js) -> a test on the world.
export const CONDITIONS = {
  'glasses-here': (w) => w.flags.askedSinta && !w.flags.glassesFound,
  'reel-here': (w) => w.flags.storageOpen && !w.flags.reelTaken,
  'bulb-here': (w) => w.flags.storageOpen && !w.flags.bulbTaken,
  'milk-here': (w) => w.flags.storageOpen && !w.flags.milkTaken,
  'watch-here': (w) => !w.flags.watchFound,
  'safe-closed': (w) => !w.flags.safeOpen,
  'letter-here': (w) => !w.flags.letterRead,
  'lever-ready': (w) => w.flags.bulbIn && w.flags.reelIn && w.flags.oiled,
  'generator-here': (w) => true,
  'fusebox-here': (w) => true,
  'fuse-here': (w) => w.flags.catFed && !w.flags.fuseFound,
};

export class World {
  constructor() {
    this.reset();
  }

  reset() {
    this.scene = 'lobby';
    this.playerX = 640;
    this.flags = {
      talkedDarma: false, askedSinta: false,
      glassesFound: false, glassesGiven: false,
      storageOpen: false, reelTaken: false, bulbTaken: false, milkTaken: false,
      watchFound: false, watchGiven: false,
      safeOpen: false, posterRead: false, letterRead: false,
      photoRead: false, ticketRead: false,
      bulbClean: false, reelReady: false,
      catFed: false, fuseFound: false, fuseIn: false, generatorOn: false,
      panelOpen: false, bulbIn: false, reelIn: false, oiled: false,
      candyTaken: false, candyGiven: false, clothTaken: false,
      victory: false, timeOut: false,
    };
    this.objectivesDone = new Set();
    this.sideDone = new Set();
    this.loreDone = new Set();
    this.score = 0;
    this.timeLeft = CONFIG.timeLimitSeconds;
    this.timeBonus = 0;
    // Dialogue queue: [{ who, text }]; empty means no dialogue showing.
    this.dialogue = [];
    this.dialogueIndex = 0;
    this.toast = '';
    this.toastUntil = 0;
    // The NPC stages the player has seen, for the "remembers you" test.
    this.npcStageSeen = { darma: 0, sinta: 0, dimas: 0, moli: 0 };
  }

  // ---- scoring ------------------------------------------------------------
  completeObjective(id) {
    if (this.objectivesDone.has(id)) return false;
    this.objectivesDone.add(id);
    this.score += CONFIG.stepScore;
    return true;
  }

  completeSide(id) {
    if (this.sideDone.has(id)) return false;
    this.sideDone.add(id);
    const q = SIDE_QUESTS.find((s) => s.id === id);
    if (q) this.score += q.score;
    return true;
  }

  completeLore(id) {
    if (this.loreDone.has(id)) return false;
    this.loreDone.add(id);
    this.score += CONFIG.loreScore;
    return true;
  }

  objectivesDoneCount() {
    return this.objectivesDone.size;
  }

  // ---- dialogue -----------------------------------------------------------
  say(lines) {
    this.dialogue = lines.map((l) => ({ ...l }));
    this.dialogueIndex = 0;
  }

  sayOne(who, text) {
    this.say([{ who, text }]);
  }

  advanceDialogue() {
    if (!this.dialogue.length) return false;
    this.dialogueIndex++;
    if (this.dialogueIndex >= this.dialogue.length) {
      this.dialogue = [];
      this.dialogueIndex = 0;
      return false;
    }
    return true;
  }

  get currentLine() {
    if (!this.dialogue.length) return null;
    return this.dialogue[this.dialogueIndex];
  }

  // ---- NPC memory ---------------------------------------------------------
  npcStage(npc) {
    switch (npc) {
      case 'darma':
        if (this.flags.victory) return 4;
        if (this.flags.oiled) return 3;
        if (this.flags.watchGiven) return 2;
        if (this.flags.askedSinta) return 1;
        return 0;
      case 'sinta':
        if (this.flags.victory) return 2;
        if (this.flags.glassesGiven) return 1;
        return 0;
      case 'dimas':
        if (this.flags.victory) return 2;
        if (this.flags.candyGiven) return 1;
        return 0;
      case 'moli':
        if (this.flags.catFed) return 1;
        return 0;
      default:
        return 0;
    }
  }

  talkTo(npc) {
    const stage = this.npcStage(npc);
    this.npcStageSeen[npc] = Math.max(this.npcStageSeen[npc], stage);
    const lines = DIALOGUE[npc][stage] || DIALOGUE[npc][0];
    this.say(lines);
    if (npc === 'darma' && !this.flags.talkedDarma) {
      this.flags.talkedDarma = true;
      this.completeObjective('talk-darma');
    }
    if (npc === 'sinta' && !this.flags.askedSinta) {
      this.flags.askedSinta = true;
      this.completeObjective('ask-sinta');
    }
    return lines;
  }

  // ---- hotspot visibility ---------------------------------------------------
  visibleHotspots(sceneDef) {
    return sceneDef.hotspots.filter((h) => {
      if (!h.cond) return true;
      const test = CONDITIONS[h.cond];
      return test ? test(this) : true;
    });
  }

  // ---- the action switch ----------------------------------------------------
  // Returns a result the UI uses for sound + toast:
  // { sound?: 'click'|'pickup'|'success'|'door'|'meow'|'projector', toast?: string }
  doAction(action, inventory) {
    const f = this.flags;
    // Navigation
    if (action.startsWith('go:')) {
      const target = action.slice(3);
      if (target === 'storage' && !f.storageOpen) {
        if (!inventory.has('keyStorage')) {
          this.sayOne('nara', EVENT_LINES.needKey);
          return { sound: 'click' };
        }
        f.storageOpen = true;
        this.sayOne('nara', 'Kunci gudang berputar. Bau film tua menyambut dari dalam.');
      }
      this.scene = target;
      return { sound: 'door' };
    }

    switch (action) {
      case 'talk:darma': this.talkTo('darma'); return { sound: 'click' };
      case 'talk:sinta': this.talkTo('sinta'); return { sound: 'click' };
      case 'talk:dimas': this.talkTo('dimas'); return { sound: 'click' };
      case 'talk:moli': {
        this.talkTo('moli');
        if (!f.catFed && inventory.has('milk')) {
          inventory.remove('milk');
          f.catFed = true;
          this.completeSide('cat');
          this.completeObjective('cat-fuse');
          this.sayOne('moli', 'Moli melahap susu itu, lalu berlari ke Ruang Mesin. Ikuti dia!');
          return { sound: 'meow' };
        }
        if (!f.catFed) {
          this.sayOne('nara', 'Moli lapar. Mungkin ada susu di gudang.');
        }
        return { sound: 'meow' };
      }

      case 'counter': {
        if (!f.candyTaken) {
          f.candyTaken = true;
          inventory.add('candy');
          this.sayOne('nara', EVENT_LINES.candyFound);
          return { sound: 'pickup' };
        }
        if (!f.clothTaken) {
          f.clothTaken = true;
          inventory.add('cloth');
          this.sayOne('nara', EVENT_LINES.clothFound);
          return { sound: 'pickup' };
        }
        this.sayOne('nara', 'Konter tiket. Tumpukan tiket lama dan segelas teh dingin Bu Sinta.');
        return { sound: 'click' };
      }

      case 'read-poster': {
        this.sayOne('nara', EVENT_LINES.posterRead);
        this.completeLore('poster-1938');
        f.posterRead = true;
        return { sound: 'click' };
      }
      case 'read-photo': {
        this.sayOne('nara', EVENT_LINES.photoRead);
        this.completeLore('photo');
        f.photoRead = true;
        return { sound: 'click' };
      }
      case 'read-letter': {
        this.sayOne('nara', EVENT_LINES.letterRead);
        this.completeLore('letter');
        f.letterRead = true;
        return { sound: 'click' };
      }

      case 'find-glasses': {
        f.glassesFound = true;
        inventory.add('glasses');
        this.sayOne('nara', EVENT_LINES.glassesFound);
        return { sound: 'pickup' };
      }
      case 'take-reel': {
        f.reelTaken = true;
        inventory.add('reel');
        this.completeObjective('storage-loot');
        this.sayOne('nara', '"Senja di Pelabuhan" — reelnya masih utuh. Sekarang bohlam dan susu.');
        return { sound: 'pickup' };
      }
      case 'take-bulb': {
        f.bulbTaken = true;
        inventory.add('bulb');
        this.sayOne('nara', 'Bohlam cadangan. Berdebu, tapi filamennya masih utuh.');
        return { sound: 'pickup' };
      }
      case 'take-milk': {
        f.milkTaken = true;
        inventory.add('milk');
        this.sayOne('nara', EVENT_LINES.milkFound);
        return { sound: 'pickup' };
      }

      case 'open-desk': {
        f.watchFound = true;
        inventory.add('watch');
        this.sayOne('nara', EVENT_LINES.watchFound);
        return { sound: 'pickup' };
      }

      case 'open-safe': {
        if (!f.posterRead) {
          this.sayOne('nara', 'Brankas tua dengan dial angka. Kodenya pasti ada di suatu tempat di bioskop ini.');
          return { sound: 'click' };
        }
        f.safeOpen = true;
        inventory.add('oil');
        inventory.add('wrench');
        this.completeLore('first-ticket');
        f.ticketRead = true;
        this.completeObjective('safe');
        this.sayOne('nara', EVENT_LINES.safeOpen);
        return { sound: 'success' };
      }

      case 'projector': {
        // The projector is a sequence: panel -> bulb -> reel -> oil.
        if (!f.panelOpen) {
          if (inventory.has('wrench')) {
            inventory.remove('wrench');
            f.panelOpen = true;
            this.sayOne('nara', 'Kunci Inggris membuka panel proyektor. Di dalamnya: soket bohlam dan tempat reel.');
            return { sound: 'success' };
          }
          this.sayOne('nara', EVENT_LINES.panelLocked);
          return { sound: 'click' };
        }
        if (!f.bulbIn) {
          if (inventory.has('cleanBulb')) {
            inventory.remove('cleanBulb');
            f.bulbIn = true;
            this.completeObjective('bulb-in');
            this.sayOne('nara', EVENT_LINES.bulbDone);
            return { sound: 'success' };
          }
          if (inventory.has('bulb')) {
            this.sayOne('nara', 'Bohlam ini masih berdebu. Bersihkan dulu dengan kain lap — pilih bohlam, lalu kain lap.');
            return { sound: 'click' };
          }
          this.sayOne('nara', 'Soket bohlam kosong. Bohlam cadangan ada di gudang.');
          return { sound: 'click' };
        }
        if (!f.reelIn) {
          if (inventory.has('readyReel')) {
            inventory.remove('readyReel');
            f.reelIn = true;
            this.completeObjective('reel-in');
            this.sayOne('nara', EVENT_LINES.reelDone);
            return { sound: 'success' };
          }
          if (inventory.has('reel')) {
            this.sayOne('nara', EVENT_LINES.needTapeFirst);
            return { sound: 'click' };
          }
          this.sayOne('nara', 'Tempat reel kosong. Reel filmnya di gudang.');
          return { sound: 'click' };
        }
        if (!f.oiled) {
          if (inventory.has('oil')) {
            inventory.remove('oil');
            f.oiled = true;
            this.completeObjective('screen-it');
            this.sayOne('darma', 'Bagus! Sekarang tarik tuasnya, Nara. Biar Rex menyala sekali lagi.');
            return { sound: 'success' };
          }
          this.sayOne('nara', 'Gigi-gigi proyektor kering. Butuh minyak proyektor dari brankas arsip.');
          return { sound: 'click' };
        }
        this.sayOne('nara', 'Semua terpasang. Tarik tuasnya!');
        return { sound: 'click' };
      }

      case 'pull-lever': {
        if (f.bulbIn && f.reelIn && f.oiled && f.generatorOn) {
          return this.win();
        }
        if (!f.generatorOn) {
          this.sayOne('nara', 'Tuasnya berat — tidak ada listrik. Generator di Ruang Mesin masih diam.');
          return { sound: 'click' };
        }
        this.sayOne('nara', 'Belum semua terpasang. Periksa proyektornya.');
        return { sound: 'click' };
      }

      case 'generator': {
        if (!f.fuseIn) {
          if (inventory.has('fuse')) {
            inventory.remove('fuse');
            f.fuseIn = true;
            this.sayOne('nara', 'Sekering terpasang. Sekarang putar engkolnya untuk menyalakan generator.');
            return { sound: 'success' };
          }
          this.sayOne('nara', EVENT_LINES.needFuseFirst);
          return { sound: 'click' };
        }
        if (!f.generatorOn) {
          f.generatorOn = true;
          this.completeObjective('generator');
          this.sayOne('nara', EVENT_LINES.generatorOn);
          return { sound: 'projector' };
        }
        this.sayOne('nara', 'Generator menderu stabil. Listrik mengalir ke seluruh Rex.');
        return { sound: 'click' };
      }

      case 'fuse-box': {
        if (!f.fuseIn && inventory.has('fuse')) {
          inventory.remove('fuse');
          f.fuseIn = true;
          this.sayOne('nara', 'Sekering terpasang di kotaknya. Nyalakan generatornya.');
          return { sound: 'success' };
        }
        this.sayOne('nara', f.fuseIn ? 'Sekering sudah terpasang.' : EVENT_LINES.needFuseFirst);
        return { sound: 'click' };
      }

      case 'find-fuse': {
        f.fuseFound = true;
        inventory.add('fuse');
        this.sayOne('nara', EVENT_LINES.fuseFound);
        return { sound: 'pickup' };
      }

      case 'examine-marquee': {
        this.sayOne('nara', 'Marquee Rex, huruf-huruf kuningan yang sudah kusam. "BIOSKOP REX — sejak 1938". Malam ini huruf-huruf itu menyala untuk terakhir kalinya.');
        return { sound: 'click' };
      }
      case 'examine-bicycle': {
        this.sayOne('nara', 'Sepeda Kakek. Dulu dia mengayuh ini keliling kota menempel poster film. Sekarang rantainya berkarat.');
        return { sound: 'click' };
      }
      case 'examine-notice': {
        this.sayOne('nara', 'Papan pengumuman: "MALAM TERAKHIR — Senja di Pelabuhan, pukul 23.00. Terima kasih, 1938–2026."');
        return { sound: 'click' };
      }
      case 'examine-screen': {
        this.sayOne('nara', f.victory ? 'Layar menyala dengan senja di pelabuhan. Kapal itu berlayar, dan semua orang menonton.' : 'Layar putih yang besar. Dulu, ribuan cerita hidup di sini.');
        return { sound: 'click' };
      }
      case 'examine-window': {
        this.sayOne('nara', 'Dari jendela kecil ini, cahaya proyektor menembus gelap studio. Seperti sulap.');
        return { sound: 'click' };
      }
      case 'examine-cans': {
        this.sayOne('nara', 'Kaleng-kaleng film tua. Judulnya pudar: komedi, drama, satu film tentang laut. Semuanya sudah diputar ratusan kali.');
        return { sound: 'click' };
      }
      case 'examine-shelves': {
        this.sayOne('nara', 'Rak arsip: map-map kuning, tiket-tiket lama, dan buku catatan penonton sejak 1938.');
        return { sound: 'click' };
      }
      case 'examine-pipes': {
        this.sayOne('nara', 'Pipa-pipa uap mendesis pelan. Ruang mesin ini jantungnya Rex — kalau dia berhenti, semuanya gelap.');
        return { sound: 'click' };
      }

      default:
        return { sound: 'click' };
    }
  }

  // Giving an item to an NPC: glasses to Sinta, watch to Darma, candy to Dimas.
  // Called from the UI when the player clicks an NPC while an item is selected.
  giveTo(npc, itemId, inventory) {
    const f = this.flags;
    if (npc === 'sinta' && itemId === 'glasses' && !f.glassesGiven) {
      inventory.remove('glasses');
      f.glassesGiven = true;
      inventory.add('keyStorage');
      this.completeObjective('glasses');
      this.talkTo('sinta');
      return { sound: 'success' };
    }
    if (npc === 'darma' && itemId === 'watch' && !f.watchGiven) {
      inventory.remove('watch');
      f.watchGiven = true;
      inventory.add('tape');
      this.completeSide('watch');
      this.completeObjective('watch');
      this.talkTo('darma');
      return { sound: 'success' };
    }
    if (npc === 'dimas' && itemId === 'candy' && !f.candyGiven) {
      inventory.remove('candy');
      f.candyGiven = true;
      this.completeSide('candy');
      this.talkTo('dimas');
      return { sound: 'success' };
    }
    return null;
  }

  win() {
    this.flags.victory = true;
    this.timeBonus = Math.round((this.timeLeft / CONFIG.timeLimitSeconds) * CONFIG.timeBonusMax);
    this.score += this.timeBonus;
    this.scene = 'studio';
    this.sayOne('nara', EVENT_LINES.victory);
    return { sound: 'success' };
  }

  // ---- save / load ----------------------------------------------------------
  toJSON() {
    return {
      scene: this.scene,
      playerX: this.playerX,
      flags: { ...this.flags },
      objectives: [...this.objectivesDone],
      side: [...this.sideDone],
      lore: [...this.loreDone],
      score: this.score,
      timeLeft: Math.round(this.timeLeft),
      timeBonus: this.timeBonus,
    };
  }

  static fromJSON(data) {
    const w = new World();
    if (!data || typeof data !== 'object') return w;
    w.scene = data.scene || 'lobby';
    w.playerX = data.playerX ?? 640;
    Object.assign(w.flags, data.flags || {});
    w.objectivesDone = new Set(data.objectives || []);
    w.sideDone = new Set(data.side || []);
    w.loreDone = new Set(data.lore || []);
    w.score = data.score || 0;
    w.timeLeft = data.timeLeft ?? CONFIG.timeLimitSeconds;
    w.timeBonus = data.timeBonus || 0;
    return w;
  }

  // Score sheet for the victory screen.
  scoreSheet() {
    return {
      steps: this.objectivesDone.size * CONFIG.stepScore,
      stepsCount: this.objectivesDone.size,
      side: [...this.sideDone].map((id) => SIDE_QUESTS.find((s) => s.id === id)).filter(Boolean),
      lore: [...this.loreDone].map((id) => LORE_ITEMS.find((l) => l.id === id)).filter(Boolean),
      timeBonus: this.timeBonus,
      total: this.score,
    };
  }
}

// Objectives list for the HUD, in order, with done state.
export function objectiveList(world) {
  return OBJECTIVES.map((o) => ({ ...o, done: world.objectivesDone.has(o.id) }));
}
