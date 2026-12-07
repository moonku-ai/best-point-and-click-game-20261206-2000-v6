// dialogue.js — every spoken line in "Bioskop Terakhir".
// NPCs remember what Nara did: each speaker has numbered stages, and the
// world advances the stage as objectives complete. The same NPC says
// something new on every visit, never the same line twice in a row.

export const SPEAKERS = {
  nara: { name: 'Nara', color: '#e8c96a' },
  darma: { name: 'Pak Darma', color: '#ffb347' },
  sinta: { name: 'Bu Sinta', color: '#e26d8a' },
  dimas: { name: 'Dimas', color: '#7fd4c1' },
  moli: { name: 'Moli', color: '#f2e6c9' },
};

// Lines per NPC, keyed by memory stage. Stage 0 is the first meeting.
export const DIALOGUE = {
  darma: [
    // stage 0 — the job
    [
      { who: 'darma', text: 'Nara. Malam ini Bioskop Rex tutup selamanya. Satu film terakhir: "Senja di Pelabuhan".' },
      { who: 'darma', text: 'Proyektornya mogok. Reel filmnya di gudang, bohlamnya mati, generatornya diam. Kau yang urus, ya?' },
      { who: 'nara', text: 'Beres, Kek. Sebelum tengah malam, layar ini menyala lagi.' },
    ],
    // stage 1 — after the glasses/key errand starts
    [
      { who: 'darma', text: 'Kunci gudang dipegang Bu Sinta. Dia di lobi, dekat konter tiket.' },
      { who: 'nara', text: 'Katanya kacamatanya hilang. Aku cari dulu.' },
    ],
    // stage 2 — after the watch is returned
    [
      { who: 'darma', text: 'Arlojiku! Sudah seminggu kucari. Kau memang cucuku.' },
      { who: 'darma', text: 'Ambil lakban film ini. Sambungan reel yang robek cuma bisa ditutup ini.' },
    ],
    // stage 3 — after the projector is oiled, before the lever
    [
      { who: 'darma', text: 'Bohlam terpasang, reel terpasang, minyak sudah. Tarik tuasnya, Nara.' },
      { who: 'darma', text: 'Biar malam terakhir Rex ini terang seperti malam pertamanya, 1938.' },
    ],
    // stage 4 — after victory
    [
      { who: 'darma', text: 'Dengar itu? Kursi-kursi berderit, penonton menahan napas. Rex hidup lagi, sekali lagi.' },
    ],
  ],
  sinta: [
    // stage 0
    [
      { who: 'sinta', text: 'Tiket terakhir sudah terjual semua, Nara. Tinggal kenangan.' },
      { who: 'sinta', text: 'Kunci gudang? Ada padaku... tapi kacamataku jatuh entah di mana. Tanpa kacamata, aku tak bisa baca label kunci.' },
      { who: 'nara', text: 'Di mana terakhir Ibu lihat?' },
      { who: 'sinta', text: 'Di Studio 1, waktu kubersihkan kursi. Coba lihat di bawah kursi baris tengah.' },
    ],
    // stage 1 — glasses returned
    [
      { who: 'sinta', text: 'Kacamataku! Nah, ini baru kelihatan dunia. Ini kunci gudangnya.' },
      { who: 'sinta', text: 'Hati-hati di gudang. Reel "Senja di Pelabuhan" di rak paling atas.' },
    ],
    // stage 2 — after the film screens
    [
      { who: 'sinta', text: 'Tiga puluh tahun aku robek tiket di sini. Malam ini, untuk terakhir kalinya, aku robek tiket dengan bangga.' },
    ],
  ],
  dimas: [
    // stage 0
    [
      { who: 'dimas', text: 'Kak Nara! Aku sudah duduk di kursi paling depan. Filmnya kapan mulai?' },
      { who: 'dimas', text: 'Ayahku bilang, dulu dia nonton film pertamanya di sini. Aku mau juga!' },
    ],
    // stage 1 — after candy
    [
      { who: 'dimas', text: 'Permen stroberi! Kakak terbaik sedunia. Aku janji duduk manis sampai film habis.' },
    ],
    // stage 2 — after victory
    [
      { who: 'dimas', text: 'Filmnya bagus sekali! Kapalnya... pelabuhannya... Aku mau jadi pelaut, Kak!' },
    ],
  ],
  moli: [
    // stage 0 — hungry
    [
      { who: 'moli', text: 'Meong. (Moli menatapmu, lalu menatap perutnya, lalu menatapmu lagi.)' },
      { who: 'nara', text: 'Lapar ya? Tunggu, aku carikan susu.' },
    ],
    // stage 1 — fed, leads to the fuse
    [
      { who: 'moli', text: 'Meong! (Moli menjilat bibirnya, lalu berlari ke Ruang Mesin sambil menoleh padamu.)' },
      { who: 'nara', text: 'Dia mau menunjukkan sesuatu. Ikuti dia!' },
    ],
  ],
};

// One-off narrator / Nara lines for world events (not NPC stages).
export const EVENT_LINES = {
  needKey: 'Gudang terkunci. Kuncinya dipegang Bu Sinta di lobi.',
  needGlassesFirst: 'Bu Sinta belum bisa membantumu. Kacamatanya masih hilang di Studio 1.',
  needTapeFirst: 'Reel ini robek di sambungannya. Butuh lakban film untuk menutupnya.',
  needFuseFirst: 'Generator diam. Kotak sekeringnya kosong — sekeringnya hilang.',
  panelLocked: 'Panel proyektor terkunci rapat. Butuh kunci Inggris untuk membukanya.',
  bulbDone: 'Bohlam bersih terpasang. Proyektor tinggal butuh reel dan minyak.',
  reelDone: 'Reel siap putar terpasang. Satu tarikan tuas lagi.',
  generatorOn: 'Generator menderu. Lampu-lampu Rex menyala satu per satu!',
  victory: 'Layar menyala. "Senja di Pelabuhan" mulai diputar — malam terakhir Bioskop Rex.',
  safeWrong: 'Bunyi klik yang salah. Kodenya pasti ada di poster pembukaan bioskop.',
  safeOpen: 'Klik! Brankas terbuka: minyak proyektor, kunci Inggris, dan tiket pertama Rex.',
  posterRead: 'Poster pembukaan, 12 Maret 1938. "Bioskop Rex — Malam Pertama". Kode brankas: tahun bioskop dibuka.',
  letterRead: 'Surat penonton pertama, 1938: "Terima kasih. Malam ini aku jatuh cinta — pada film, dan pada seseorang di kursi sebelah."',
  photoRead: 'Foto hitam-putih: seorang lelaki muda di depan Rex yang baru dicat. Di belakangnya tertulis: "Darma, 1938". Kakek... masih muda sekali.',
  ticketRead: 'Tiket pertama yang pernah dijual Rex. Nomor 000001, harga: dua sen.',
  candyFound: 'Permen stroberi di balik konter. Dimas pasti suka.',
  clothFound: 'Kain lap bersih. Cocok untuk membersihkan bohlam.',
  fuseFound: 'Sekering! Moli tidur di atasnya selama ini. Kucing memang tahu tempat hangat.',
  watchFound: 'Arloji tua di laci arsip. Di belakangnya terukir: "Untuk Darma — 1938".',
  glassesFound: 'Kacamata Bu Sinta, di bawah kursi baris tengah. Satu lensanya retak sedikit.',
  milkFound: 'Kaleng susu di rak gudang. Moli pasti senang.',
  timeOut: 'Tengah malam. Lampu Rex padam satu per satu... tapi ceritanya belum selesai. Coba lagi.',
};
