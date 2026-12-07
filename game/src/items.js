// items.js — every object Nara can carry, and the three combine recipes.
// Items are plain data: id, short name, long name, colour, and the draw
// hint the inventory strip uses (a simple shape per item kind).

export const ITEM_DEFS = {
  glasses:   { name: 'Kacamata',    short: 'Kacamata',  color: '#c9a227', shape: 'glasses' },
  keyStorage:{ name: 'Kunci Gudang', short: 'Kunci',    color: '#c9a227', shape: 'key' },
  reel:      { name: 'Reel Film',    short: 'Reel',     color: '#8a5a30', shape: 'reel' },
  bulb:      { name: 'Bohlam Cadangan', short: 'Bohlam', color: '#ffd9a0', shape: 'bulb' },
  milk:      { name: 'Kaleng Susu',  short: 'Susu',     color: '#f2e6c9', shape: 'can' },
  cloth:     { name: 'Kain Lap',     short: 'Kain',     color: '#7d2230', shape: 'cloth' },
  watch:     { name: 'Arloji Pak Darma', short: 'Arloji', color: '#e8c96a', shape: 'watch' },
  tape:      { name: 'Lakban Film',  short: 'Lakban',   color: '#123a3a', shape: 'tape' },
  oil:       { name: 'Minyak Proyektor', short: 'Minyak', color: '#8a5a30', shape: 'bottle' },
  wrench:    { name: 'Kunci Inggris', short: 'K. Inggris', color: '#9aa0a6', shape: 'wrench' },
  fuse:      { name: 'Sekering',     short: 'Sekering', color: '#c9a227', shape: 'fuse' },
  candy:     { name: 'Permen Stroberi', short: 'Permen', color: '#e26d8a', shape: 'candy' },
  cleanBulb: { name: 'Bohlam Bersih', short: 'B. Bersih', color: '#fff3d0', shape: 'bulb' },
  readyReel: { name: 'Reel Siap Putar', short: 'R. Siap', color: '#c9a227', shape: 'reel' },
};

// Combine recipes: two item ids -> a new item. Wrong pairs are refused
// with a line of dialogue, never silently swallowed.
export const RECIPES = [
  {
    a: 'bulb', b: 'cloth',
    result: 'cleanBulb',
    line: 'Nara mengelap bohlam sampai bening. Sekarang cahayanya pasti terang.',
  },
  {
    a: 'reel', b: 'tape',
    result: 'readyReel',
    line: 'Lakban menutup sambungan film yang robek. Reel siap diputar.',
  },
];

export class Inventory {
  constructor() {
    this.items = []; // item ids, in pickup order
    this.selected = null; // id selected for combining / using
  }

  has(id) {
    return this.items.includes(id);
  }

  add(id) {
    if (!this.has(id)) this.items.push(id);
  }

  remove(id) {
    this.items = this.items.filter((i) => i !== id);
    if (this.selected === id) this.selected = null;
  }

  // Click an item, then click another: try to combine them.
  // Returns { ok, message } — the world decides what the message says.
  tryCombine(firstId, secondId) {
    if (firstId === secondId) {
      return { ok: false, message: 'Itu benda yang sama. Pilih dua benda berbeda.' };
    }
    for (const r of RECIPES) {
      const match =
        (r.a === firstId && r.b === secondId) || (r.a === secondId && r.b === firstId);
      if (match) {
        this.remove(r.a);
        this.remove(r.b);
        this.add(r.result);
        return { ok: true, message: r.line, result: r.result };
      }
    }
    return { ok: false, message: 'Dua benda itu tidak nyambung. Coba pasangan lain.' };
  }

  toJSON() {
    return { items: [...this.items], selected: this.selected };
  }

  static fromJSON(data) {
    const inv = new Inventory();
    inv.items = Array.isArray(data.items) ? [...data.items] : [];
    inv.selected = data.selected ?? null;
    return inv;
  }
}
