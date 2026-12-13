// World rules: cast, wait, read the bite, fight the tension, count the catch.
// Phases: title -> aim -> flying -> waiting -> bite -> reeling -> caught -> aim
// The tide clock runs through all of it; flooded spots force you higher.
import { DAY_SECONDS, GOAL_COINS, SPOTS, SPECIES, GEAR, TIDE_STAGES, zoneOf, waterY } from './config.js';

let seed = 7;
export function reseed(s) { seed = s >>> 0 || 7; }
function rnd() { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; }
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

export function newWorld() {
  return {
    phase: 'title', t: 0, dayLeft: DAY_SECONDS, spot: 0,
    power: 0, powerDir: 1, charging: false,
    bobber: null, fish: null, biteTimer: 0, biteWindow: 0,
    tension: 0, distance: 0, stamina: 0, surge: 0, surgeWarn: 0, slack: 0,
    coins: 0, log: [], caught: null, caughtTimer: 0, message: '', msgTimer: 0,
    gear: {}, shopOpen: false, over: false, won: false, splashes: [], shake: 0,
    ambient: Array.from({ length: 14 }, (_, i) => ({
      x: 380 + rnd() * 560, depth: 40 + rnd() * 240, sp: 12 + rnd() * 30,
      dir: i % 2 ? 1 : -1, kind: SPECIES[i % SPECIES.length], ph: rnd() * 6.28,
    })),
  };
}

export const tideStage = w => clamp(Math.floor((DAY_SECONDS - w.dayLeft) / (DAY_SECONDS / TIDE_STAGES)), 0, TIDE_STAGES - 1);
export const spotFlooded = (w, i) => tideStage(w) >= SPOTS[i].floodsAt;

function say(w, text) { w.message = text; w.msgTimer = 3.2; }

export function startDay(w) {
  Object.assign(w, newWorld(), { phase: 'aim' });
  say(w, 'Cast before the tide takes the Low Pier!');
}

export function moveSpot(w, i) {
  if (w.phase !== 'aim' || i === w.spot) return;
  if (spotFlooded(w, i)) { say(w, SPOTS[i].name + ' is underwater!'); return; }
  w.spot = i; say(w, 'Fishing from ' + SPOTS[i].name);
}

export function buyGear(w, i) {
  const g = GEAR[i];
  if (!g || w.gear[g.id] || w.coins < g.cost) return false;
  w.coins -= g.cost; w.gear[g.id] = true; say(w, g.name + ' bought!'); return true;
}

function pickSpecies(w, zone) {
  const tide = tideStage(w);
  let pool = SPECIES.filter(s => s.zone === zone && tide >= s.minTide);
  if (!pool.length) pool = SPECIES.filter(s => s.zone === zone);
  // Gold koi ride the flood line: likeliest in the Reef once the tide is up.
  const weights = pool.map(s => {
    let wt = s.gold ? 0.55 : s.value > 60 ? 0.7 : 2.2;
    if (w.gear.lure && s.value >= 55) wt *= 2;
    return wt;
  });
  let roll = rnd() * weights.reduce((a, b) => a + b, 0);
  for (let i = 0; i < pool.length; i++) { roll -= weights[i]; if (roll <= 0) return pool[i]; }
  return pool[0];
}

export function releaseCast(w) {
  const spot = SPOTS[w.spot];
  const reach = spot.reach * (w.gear.rod ? 1.22 : 1);
  const landX = spot.x + 150 + w.power * 620 * reach;
  w.bobber = { x: spot.x + 70, y: spot.deckY - 95, vx: (landX - spot.x) * 1.15, vy: -330 - w.power * 160, landX };
  w.phase = 'flying'; w.charging = false;
}

export function hookFish(w) {
  if (w.phase !== 'bite') return;
  const zone = zoneOf(w.bobber.x);
  w.fish = pickSpecies(w, zone);
  w.phase = 'reeling'; w.distance = clamp((w.bobber.x - SPOTS[w.spot].x) / 6, 35, 100);
  w.stamina = 55 + w.fish.fight * 70; w.tension = 30; w.surge = 0; w.surgeWarn = 1.4 + rnd() * 1.6; w.slack = 0;
  say(w, 'Hooked: ' + w.fish.name + '! Hold to reel — release when it surges!');
}

function landCatch(w) {
  const sizeKg = (0.4 + rnd() * 2.4 * w.fish.size).toFixed(1);
  const value = Math.round(w.fish.value * (0.8 + rnd() * 0.7));
  const entry = { name: w.fish.name, kg: sizeKg, value, gold: !!w.fish.gold };
  w.log.unshift(entry); w.coins += value; w.caught = entry; w.caughtTimer = 2.6;
  w.phase = 'caught'; w.fish = null; w.bobber = null;
  say(w, 'Caught ' + entry.name + ' ' + sizeKg + 'kg — sold for ' + value + 'c!');
}

function loseFish(w, why) {
  w.phase = 'aim'; w.fish = null; w.bobber = null; w.power = 0; say(w, why);
}

export function step(w, dt, input) {
  w.t += dt; if (w.msgTimer > 0) w.msgTimer -= dt;
  for (const a of w.ambient) { a.x += a.dir * a.sp * dt; if (a.x > 980) a.dir = -1; if (a.x < 360) a.dir = 1; }
  w.splashes = w.splashes.filter(s => (s.life -= dt) > 0);
  if (w.phase === 'title' || w.over) return;

  const before = tideStage(w);
  w.dayLeft -= dt;
  if (tideStage(w) > before) {
    say(w, 'THE TIDE RISES! ' + (spotFlooded(w, w.spot) ? SPOTS[w.spot].name + ' is flooding — move up!' : 'Gold koi ride the flood line!'));
    w.shake = 0.5;
    if (spotFlooded(w, w.spot) && w.phase === 'aim') w.spot = SPOTS.findIndex((_, i) => !spotFlooded(w, i));
  }
  if (w.dayLeft <= 0) {
    w.dayLeft = 0; w.over = true; w.won = w.coins >= GOAL_COINS; w.phase = 'over'; return;
  }
  if (w.shake > 0) w.shake -= dt;

  if (w.phase === 'aim') {
    if (input.hold) {
      w.charging = true;
      w.power += w.powerDir * dt * 0.85;
      if (w.power >= 1) { w.power = 1; w.powerDir = -1; }
      if (w.power <= 0) { w.power = 0; w.powerDir = 1; }
    } else if (w.charging) releaseCast(w);
  } else if (w.phase === 'flying') {
    const b = w.bobber; b.vy += 620 * dt; b.x += b.vx * dt; b.y += b.vy * dt;
    if (b.y >= waterY(tideStage(w))) {
      b.y = waterY(tideStage(w)); w.phase = 'waiting';
      w.biteTimer = 1.2 + rnd() * 3.2; splash(w, b.x, b.y, 10);
      say(w, 'Bobber in the ' + ['Shallows', 'Reef', 'Deep'][zoneOf(b.x)] + '… wait for the bite!');
    }
  } else if (w.phase === 'waiting') {
    w.biteTimer -= dt;
    if (w.biteTimer <= 0) { w.phase = 'bite'; w.biteWindow = 0.85; splash(w, w.bobber.x, w.bobber.y, 16); say(w, 'BITE! Click / SPACE to hook!'); }
  } else if (w.phase === 'bite') {
    w.biteWindow -= dt;
    if (w.biteWindow <= 0) loseFish(w, 'Too slow — it stole the bait.');
  } else if (w.phase === 'reeling') {
    const cap = w.gear.line ? 135 : 100;
    if (w.surgeWarn > 0) { w.surgeWarn -= dt; if (w.surgeWarn <= 0) w.surge = 0.9 + rnd() * 0.7; }
    else if (w.surge > 0) { w.surge -= dt; if (w.surge <= 0) w.surgeWarn = 1.3 + rnd() * 1.8; }
    const surging = w.surge > 0;
    if (input.hold) {
      w.tension += (surging ? 62 : 26) * w.fish.fight * dt + 14 * dt;
      w.distance -= (surging ? 2 : 15) * dt; w.stamina -= 13 * dt; w.slack = 0;
    } else {
      w.tension -= 46 * dt; w.distance += (surging ? 9 : 2.5) * dt;
      w.slack = w.tension < 8 ? w.slack + dt : 0;
    }
    w.tension = clamp(w.tension, 0, cap + 30);
    if (rnd() < dt * 6) splash(w, fishX(w), waterY(tideStage(w)), surging ? 14 : 6);
    if (w.tension >= cap) return loseFish(w, 'LINE SNAPPED! Release during a surge.');
    if (w.slack > 2.2) return loseFish(w, 'Slack line — it shook the hook.');
    if (w.distance <= 4 || w.stamina <= 0) return landCatch(w);
    if (w.distance > 115) return loseFish(w, 'It ran to the Deep and broke free.');
  } else if (w.phase === 'caught') {
    w.caughtTimer -= dt;
    if (w.caughtTimer <= 0) { w.phase = 'aim'; w.power = 0; w.powerDir = 1; }
  }
}

export function fishX(w) {
  const spot = SPOTS[w.spot];
  return spot.x + 60 + w.distance * 5.4;
}
export function splash(w, x, y, n) {
  for (let i = 0; i < n; i++) w.splashes.push({ x, y, vx: (rnd() - 0.5) * 190, vy: -60 - rnd() * 190, life: 0.5 + rnd() * 0.5 });
}
