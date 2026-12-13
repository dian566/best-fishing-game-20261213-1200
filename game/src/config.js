// TIDEBOUND — one pier, one rising tide. The water climbs all day and drowns
// your fishing spots one by one; the gold koi only ride the flood line.
export const W = 1280, H = 800;
export const DAY_SECONDS = 90;          // dawn to dusk
export const GOAL_COINS = 300;          // earn this before dusk to win the day
export const TIDE_STAGES = 5;           // water rises one stage every ~20s
export const WATER_BASE = 470;          // surface y at stage 0 (canvas coords)
export const TIDE_RISE = 34;            // px the surface climbs per stage

// Fishing spots along the pier, low to high. The tide floods them in order.
export const SPOTS = [
  { name: 'Low Pier',   x: 210, deckY: 438, floodsAt: 2, reach: 0.82 },
  { name: 'Reef Rocks', x: 330, deckY: 398, floodsAt: 3, reach: 0.95 },
  { name: 'High Tower', x: 120, deckY: 318, floodsAt: 99, reach: 1.08 },
];

// Cast landing x decides the zone; deeper water holds richer fish.
export const ZONES = [
  { name: 'Shallows', until: 560 },
  { name: 'Reef',     until: 820 },
  { name: 'The Deep', until: 9999 },
];

// Species: zone, value, fight strength, colours, minimum tide stage.
export const SPECIES = [
  { name: 'Sunperch',      zone: 0, value: 12,  fight: 0.35, size: 0.8, body: '#f2b544', fin: '#d97b2f', minTide: 0 },
  { name: 'Kelp Darter',   zone: 0, value: 18,  fight: 0.5,  size: 0.7, body: '#5fbf77', fin: '#2e7d4f', minTide: 0 },
  { name: 'Reef Snapper',  zone: 1, value: 34,  fight: 0.65, size: 1.0, body: '#e85d75', fin: '#a8324a', minTide: 0 },
  { name: 'Lantern Eel',   zone: 1, value: 55,  fight: 0.8,  size: 1.25, body: '#7fe7dc', fin: '#2b8f9e', minTide: 2, eel: true },
  { name: 'Tidebound Koi', zone: 1, value: 120, fight: 1.0,  size: 1.15, body: '#ffd23e', fin: '#ff8c1a', minTide: 2, gold: true },
  { name: 'Abyssal Marlin',zone: 2, value: 95,  fight: 1.15, size: 1.5, body: '#4a6fd4', fin: '#27356e', minTide: 0, marlin: true },
  { name: 'Moon Guppy',    zone: 2, value: 70,  fight: 0.55, size: 0.65, body: '#c9b8ff', fin: '#7a5fd0', minTide: 3 },
];

// Shop gear: each changes how the next cast fishes.
export const GEAR = [
  { id: 'lure', name: 'Glow Lure',  cost: 60, desc: 'rare fish bite 2x as often' },
  { id: 'rod',  name: 'Long Rod',   cost: 80, desc: 'casts reach The Deep easily' },
  { id: 'line', name: 'Braid Line', cost: 70, desc: 'tension cap +35, fewer snaps' },
];

export function zoneOf(x) { return ZONES.findIndex(z => x < z.until); }
export function waterY(tide) { return WATER_BASE - tide * TIDE_RISE; }
