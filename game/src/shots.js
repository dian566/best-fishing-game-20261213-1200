// Screenshot scenes (?shot=cover|cast|reel|dusk): each stages the real world
// into a moment a player actually reaches, so frames show the game's own code.
import { SPECIES, waterY } from './config.js';
import { startDay, splash } from './world.js';

const LOG = [
  { name: 'Tidebound Koi', kg: '2.1', value: 118, gold: true },
  { name: 'Reef Snapper', kg: '1.4', value: 36, gold: false },
  { name: 'Lantern Eel', kg: '1.8', value: 57, gold: false },
  { name: 'Sunperch', kg: '0.6', value: 13, gold: false },
];

export function stageShot(name, w) {
  startDay(w);
  if (name === 'cast') {
    w.dayLeft = 74; w.spot = 0; w.charging = true; w.power = 0.68;
    w.log = LOG.slice(2); w.coins = 70; w.message = 'Aim for the Reef — richer fish, harder fight'; w.msgTimer = 9;
  } else if (name === 'dusk') {
    w.dayLeft = 0; w.over = true; w.won = true; w.phase = 'over'; w.spot = 2;
    w.log = LOG; w.coins = 224 + 118; w.gear = { lure: true, line: true };
  } else { // cover + reel: gold koi on the line at the flood line, Low Pier drowned
    w.dayLeft = name === 'cover' ? 41 : 52;
    w.spot = 1; w.phase = 'reeling';
    w.fish = SPECIES.find(s => s.gold);
    w.distance = 46; w.tension = name === 'cover' ? 74 : 48;
    w.surge = name === 'cover' ? 0.7 : 0; w.surgeWarn = 2;
    w.log = LOG.slice(1); w.coins = 106; w.gear = { lure: true };
    w.message = name === 'cover'
      ? 'Low Pier is underwater — gold koi ride the flood line!'
      : 'Hold to reel, release when it surges!';
    w.msgTimer = 9;
    splash(w, 638, waterY(2), 22);
  }
  w.t = 12.4;
  return w;
}
