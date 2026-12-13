// Boot + input: mouse and keyboard both cast, hook and reel; 1/2/3 move spot,
// B toggles the shop (click a gear row to buy), R restarts the day.
import { W, H } from './config.js';
import { newWorld, startDay, step, hookFish, moveSpot, buyGear, reseed } from './world.js';
import { draw } from './render.js';
import { stageShot } from './shots.js';
import { sfx } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');
const params = new URLSearchParams(location.search);
reseed(Number(params.get('seed') || 7));
let world = newWorld();
const shot = params.get('shot');
if (shot) stageShot(shot, world);

const input = { hold: false };
let lastPhase = world.phase, lastCoins = 0;

function press() {
  if (world.phase === 'title' || world.over) { startDay(world); return; }
  if (world.phase === 'bite') { hookFish(world); sfx.hook(); return; }
  input.hold = true;
}
function release() { input.hold = false; }

canvas.addEventListener('pointerdown', e => {
  const r = canvas.getBoundingClientRect();
  const x = (e.clientX - r.left) * W / r.width, y = (e.clientY - r.top) * H / r.height;
  if (x > 992 && world.phase !== 'title') { // shop rows in the panel
    const i = Math.floor((y - 504) / 56);
    if (i >= 0 && i < 3 && buyGear(world, i)) sfx.buy();
    return;
  }
  press();
});
addEventListener('pointerup', release);
addEventListener('keydown', e => {
  if (e.repeat) return;
  if (e.code === 'Space') { e.preventDefault(); press(); }
  else if (e.key >= '1' && e.key <= '3') moveSpot(world, Number(e.key) - 1);
  else if (e.key === 'b' || e.key === 'B') world.shopOpen = !world.shopOpen;
  else if (e.key === 'r' || e.key === 'R') startDay(world);
});
addEventListener('keyup', e => { if (e.code === 'Space') release(); });

function resize() {
  const scale = Math.min(innerWidth / W, innerHeight / H);
  canvas.width = W; canvas.height = H;
  canvas.style.width = W * scale + 'px'; canvas.style.height = H * scale + 'px';
}
addEventListener('resize', resize); resize();

let prev = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - prev) / 1000); prev = now;
  if (!shot) step(world, dt, input);
  if (world.phase !== lastPhase) {
    if (world.phase === 'flying') sfx.cast();
    if (world.phase === 'waiting') sfx.splash();
    if (world.phase === 'bite') sfx.bite();
    if (world.phase === 'caught') sfx.caught();
    if (world.phase === 'aim' && lastPhase === 'reeling') sfx.snap();
    lastPhase = world.phase;
    status.textContent = world.message || world.phase;
  }
  if (world.coins !== lastCoins) { lastCoins = world.coins; }
  draw(ctx, world);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
