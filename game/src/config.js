// config.js — every tunable number for "Bioskop Terakhir" (Bioskop Rex, 1938).
// One place to balance the game: palette, timing, scoring, scene list.

export const CONFIG = {
  // Canvas the game draws in; CSS scales it to the window.
  width: 1280,
  height: 720,

  // The one memorable look: old-cinema velvet burgundy, brass gold, warm
  // projector amber, deep teal shadow. Nothing here is borrowed from the
  // sea-night navy of the lighthouse entry or the dusk purple of the station.
  palette: {
    velvet: '#5a1620',      // deep burgundy curtain / carpet
    velvetDark: '#3a0e15',
    velvetLight: '#7d2230',
    brass: '#c9a227',       // gold trim, marquee, fixtures
    brassLight: '#e8c96a',
    amber: '#ffb347',       // projector beam, lamp glow
    amberSoft: '#ffd9a0',
    cream: '#f2e6c9',       // paper, tickets, screen light
    paper: '#e8d9b0',
    teal: '#123a3a',        // shadow teal
    tealDark: '#0a2323',
    ink: '#1c1210',         // near-black warm
    wood: '#6b4423',
    woodDark: '#4a2c15',
    woodLight: '#8a5a30',
    seatRed: '#8a2a2a',
    screenGlow: '#fff3d0',
  },

  // Midnight countdown: generous on purpose, so the game is winnable.
  // 15 real minutes; the time bonus pays for finishing fast.
  timeLimitSeconds: 15 * 60,
  timeBonusMax: 375,

  // Scoring: 13 main steps x 75 = 975, side quests 175, lore 100, time 375.
  stepScore: 75,
  sideQuestScores: { watch: 75, cat: 50, candy: 50 },
  loreScore: 25,

  // Player walk speed across a scene (pixels per second).
  walkSpeed: 260,
  // How close the player must stand to a hotspot before its action runs.
  useDistance: 90,

  // Particles: dust motes drifting in the projector beam.
  dustCount: 70,
  particleCap: 500,

  // Music: a slow waltz in A minor, played by the WebAudio sequencer.
  musicBpm: 96,

  // Volumes (0..1). Music stays below the effects.
  masterVolume: 0.5,
  musicVolume: 0.22,
  sfxVolume: 0.6,

  // Save key in LocalStorage.
  saveKey: 'bioskop-terakhir-save-v1',

  // The seven scenes, in nav order.
  scenes: ['street', 'lobby', 'studio', 'projector', 'storage', 'archive', 'boiler'],
  sceneNames: {
    street: 'Jalan Depan',
    lobby: 'Lobi',
    studio: 'Studio 1',
    projector: 'Ruang Proyektor',
    storage: 'Gudang Film',
    archive: 'Ruang Arsip',
    boiler: 'Ruang Mesin',
  },
};

// The 13 main objectives, in story order. Each carries its short HUD label.
export const OBJECTIVES = [
  { id: 'talk-darma', label: 'Bicara dengan Pak Darma' },
  { id: 'ask-sinta', label: 'Tanya Bu Sinta soal kunci gudang' },
  { id: 'glasses', label: 'Kembalikan kacamata Bu Sinta' },
  { id: 'storage-loot', label: 'Ambil reel film & bohlam di Gudang' },
  { id: 'watch', label: 'Kembalikan arloji Pak Darma' },
  { id: 'safe', label: 'Buka brankas arsip (kode dari poster)' },
  { id: 'clean-bulb', label: 'Bersihkan bohlam proyektor' },
  { id: 'ready-reel', label: 'Siapkan reel film dengan lakban' },
  { id: 'cat-fuse', label: 'Beri susu ke Moli, dapatkan sekering' },
  { id: 'generator', label: 'Nyalakan generator di Ruang Mesin' },
  { id: 'bulb-in', label: 'Pasang bohlam bersih di proyektor' },
  { id: 'reel-in', label: 'Pasang reel siap putar di proyektor' },
  { id: 'screen-it', label: 'Lumasi proyektor & tarik tuasnya' },
];

// Side quests and lore, for the score sheet on the victory screen.
export const SIDE_QUESTS = [
  { id: 'watch', label: 'Arloji Pak Darma kembali', score: 75 },
  { id: 'cat', label: 'Moli kenyang, sekering ketemu', score: 50 },
  { id: 'candy', label: 'Permen untuk Dimas', score: 50 },
];

export const LORE_ITEMS = [
  { id: 'poster-1938', label: 'Poster pembukaan 1938' },
  { id: 'letter', label: 'Surat penonton pertama' },
  { id: 'photo', label: 'Foto hitam-putih pendiri' },
  { id: 'first-ticket', label: 'Tiket pertama Bioskop Rex' },
];
