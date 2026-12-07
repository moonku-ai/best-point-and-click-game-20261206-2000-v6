// scenes.js — the seven rooms of Bioskop Rex and every hotspot in them.
// A hotspot is data: its rectangle, its label, the action id the world
// runs, and an optional condition key that hides it until the story
// reaches it. Nothing here knows how an action works — world.js does.

export const SCENE_ORDER = ['street', 'lobby', 'studio', 'projector', 'storage', 'archive', 'boiler'];

// Where Nara stands when she enters each scene (x on the floor line).
export const SCENE_ENTRY_X = {
  street: 640, lobby: 640, studio: 640, projector: 300,
  storage: 640, archive: 640, boiler: 640,
};

// Floor line (y) where characters stand in each scene.
export const SCENE_FLOOR_Y = {
  street: 600, lobby: 600, studio: 610, projector: 600,
  storage: 600, archive: 600, boiler: 600,
};

// Hotspots: { id, x, y, w, h, label, action, cond? }
// cond keys are resolved by world.js (CONDITIONS). No cond = always shown.
export const SCENES = {
  street: {
    title: 'Jalan Depan — Bioskop Rex',
    hotspots: [
      { id: 'marquee', x: 430, y: 90, w: 420, h: 120, label: 'Marquee Bioskop Rex', action: 'examine-marquee' },
      { id: 'door-lobby', x: 560, y: 330, w: 160, h: 270, label: 'Pintu Masuk Lobi', action: 'go:lobby' },
      { id: 'bicycle', x: 180, y: 500, w: 150, h: 100, label: 'Sepeda Tua', action: 'examine-bicycle' },
      { id: 'notice', x: 880, y: 300, w: 140, h: 180, label: 'Papan Pengumuman', action: 'examine-notice' },
    ],
  },
  lobby: {
    title: 'Lobi — Karpet Merah & Lampu Kuning',
    hotspots: [
      { id: 'sinta', x: 790, y: 440, w: 90, h: 160, label: 'Bu Sinta', action: 'talk:sinta' },
      { id: 'counter', x: 720, y: 420, w: 220, h: 180, label: 'Konter Tiket', action: 'counter' },
      { id: 'poster', x: 380, y: 150, w: 150, h: 200, label: 'Poster Pembukaan 1938', action: 'read-poster' },
      { id: 'photo', x: 550, y: 170, w: 120, h: 150, label: 'Foto Hitam-Putih', action: 'read-photo' },
      { id: 'moli', x: 860, y: 360, w: 110, h: 70, label: 'Moli si Kucing', action: 'talk:moli' },
      { id: 'door-studio', x: 60, y: 330, w: 110, h: 270, label: 'Pintu Studio 1', action: 'go:studio' },
      { id: 'door-archive', x: 1130, y: 330, w: 110, h: 270, label: 'Pintu Ruang Arsip', action: 'go:archive' },
      { id: 'door-street', x: 560, y: 380, w: 160, h: 220, label: 'Keluar ke Jalan', action: 'go:street' },
      { id: 'door-projector', x: 990, y: 330, w: 90, h: 270, label: 'Tangga ke Proyektor', action: 'go:projector' },
    ],
  },
  studio: {
    title: 'Studio 1 — Kursi Merah & Layar Putih',
    hotspots: [
      { id: 'dimas', x: 560, y: 430, w: 110, h: 130, label: 'Dimas', action: 'talk:dimas' },
      { id: 'seat-glasses', x: 480, y: 480, w: 320, h: 80, label: 'Kursi Baris Tengah', action: 'find-glasses', cond: 'glasses-here' },
      { id: 'screen', x: 330, y: 120, w: 620, h: 260, label: 'Layar Bioskop', action: 'examine-screen' },
      { id: 'projector-window', x: 1080, y: 180, w: 120, h: 90, label: 'Jendela Proyektor', action: 'examine-window' },
      { id: 'door-lobby', x: 60, y: 380, w: 110, h: 220, label: 'Kembali ke Lobi', action: 'go:lobby' },
    ],
  },
  projector: {
    title: 'Ruang Proyektor — Mesin & Cahaya',
    hotspots: [
      { id: 'darma', x: 920, y: 300, w: 110, h: 260, label: 'Pak Darma', action: 'talk:darma' },
      { id: 'projector-machine', x: 480, y: 220, w: 320, h: 300, label: 'Proyektor Tua', action: 'projector' },
      { id: 'lever', x: 830, y: 300, w: 90, h: 200, label: 'Tuas Proyektor', action: 'pull-lever', cond: 'lever-ready' },
      { id: 'film-cans', x: 1020, y: 300, w: 160, h: 180, label: 'Rak Kaleng Film', action: 'examine-cans' },
      { id: 'door-lobby', x: 60, y: 380, w: 110, h: 220, label: 'Turun ke Lobi', action: 'go:lobby' },
    ],
  },
  storage: {
    title: 'Gudang Film — Rak & Debu',
    hotspots: [
      { id: 'shelf-reel', x: 200, y: 220, w: 220, h: 180, label: 'Rak Reel Film', action: 'take-reel', cond: 'reel-here' },
      { id: 'shelf-bulb', x: 480, y: 220, w: 220, h: 180, label: 'Rak Bohlam', action: 'take-bulb', cond: 'bulb-here' },
      { id: 'shelf-milk', x: 760, y: 220, w: 220, h: 180, label: 'Rak Kaleng', action: 'take-milk', cond: 'milk-here' },
      { id: 'door-lobby', x: 60, y: 380, w: 110, h: 220, label: 'Kembali ke Lobi', action: 'go:lobby' },
    ],
  },
  archive: {
    title: 'Ruang Arsip — Kertas & Kenangan',
    hotspots: [
      { id: 'desk', x: 200, y: 350, w: 260, h: 180, label: 'Meja Arsip', action: 'open-desk', cond: 'watch-here' },
      { id: 'safe', x: 560, y: 250, w: 180, h: 250, label: 'Brankas Tua', action: 'open-safe', cond: 'safe-closed' },
      { id: 'letter', x: 800, y: 300, w: 160, h: 140, label: 'Surat Penonton Pertama', action: 'read-letter', cond: 'letter-here' },
      { id: 'shelves', x: 1000, y: 200, w: 200, h: 280, label: 'Rak Arsip', action: 'examine-shelves' },
      { id: 'door-lobby', x: 60, y: 380, w: 110, h: 220, label: 'Kembali ke Lobi', action: 'go:lobby' },
    ],
  },
  boiler: {
    title: 'Ruang Mesin — Generator & Pipa',
    hotspots: [
      { id: 'generator', x: 420, y: 250, w: 300, h: 300, label: 'Generator Tua', action: 'generator', cond: 'generator-here' },
      { id: 'fuse-box', x: 800, y: 250, w: 150, h: 200, label: 'Kotak Sekering', action: 'fuse-box', cond: 'fusebox-here' },
      { id: 'moli-spot', x: 1010, y: 480, w: 140, h: 90, label: 'Tempat Tidur Moli', action: 'find-fuse', cond: 'fuse-here' },
      { id: 'pipes', x: 150, y: 150, w: 200, h: 200, label: 'Pipa Uap', action: 'examine-pipes' },
      { id: 'door-lobby', x: 60, y: 380, w: 110, h: 220, label: 'Kembali ke Lobi', action: 'go:lobby' },
    ],
  },
};

// Which scenes connect to which, for the nav dots (all scenes reachable
// from the lobby; the lobby is the hub).
export const NAV_FROM_LOBBY = ['street', 'studio', 'projector', 'archive', 'boiler'];
