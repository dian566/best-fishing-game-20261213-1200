// Rendering: dawn-to-dusk sky, a pier the tide eats plank by plank, species-
// coloured fish under clear water, and the day log / shop panel that prices it.
import { W, H, SPOTS, GEAR, GOAL_COINS, DAY_SECONDS, waterY } from './config.js';
import { tideStage, spotFlooded, fishX } from './world.js';

const PANEL_X = 1000;
function lerp(a, b, t) { return a + (b - a) * t; }
function mix(c1, c2, t) {
  const p = c => [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)];
  const [a, b] = [p(c1), p(c2)];
  return `rgb(${a.map((v, i) => Math.round(lerp(v, b[i], t))).join(',')})`;
}
function rr(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }
function text(ctx, s, x, y, size, color, align = 'left', weight = 800) {
  ctx.font = `${weight} ${size}px system-ui, sans-serif`; ctx.fillStyle = color;
  ctx.textAlign = align; ctx.textBaseline = 'middle'; ctx.fillText(s, x, y);
}

export function drawFish(ctx, x, y, s, dir, sp, t, alpha = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(dir * s, s); ctx.globalAlpha = alpha;
  const wag = Math.sin(t * 9 + x * 0.05) * 0.35;
  ctx.fillStyle = sp.fin;
  ctx.beginPath(); ctx.moveTo(-26, 0); ctx.lineTo(-44, -15 + wag * 18); ctx.lineTo(-44, 15 + wag * 18); ctx.closePath(); ctx.fill();
  ctx.fillStyle = sp.body;
  ctx.beginPath(); ctx.ellipse(0, 0, sp.eel ? 42 : 30, sp.eel ? 10 : 15, 0, 0, 6.29); ctx.fill();
  if (sp.marlin) { ctx.beginPath(); ctx.moveTo(28, -2); ctx.lineTo(58, 2); ctx.lineTo(28, 5); ctx.closePath(); ctx.fill(); }
  ctx.fillStyle = sp.fin;
  ctx.beginPath(); ctx.ellipse(-2, -13, 13, 7, -0.5, 0, 6.29); ctx.fill();
  ctx.beginPath(); ctx.ellipse(4, 10, 10, 5, 0.6 + wag, 0, 6.29); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,.55)';
  ctx.beginPath(); ctx.ellipse(6, 5, 18, 6, 0, 0, 6.29); ctx.fill();
  if (sp.gold) { ctx.strokeStyle = '#fff3b0'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.ellipse(0, 0, 32, 17, 0, 0, 6.29); ctx.stroke(); }
  ctx.fillStyle = '#10202e'; ctx.beginPath(); ctx.arc(19, -4, 3.4, 0, 6.29); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(20, -5, 1.2, 0, 6.29); ctx.fill();
  ctx.restore();
}

function drawSky(ctx, w) {
  const day = 1 - w.dayLeft / DAY_SECONDS; // 0 dawn -> 1 dusk
  const g = ctx.createLinearGradient(0, 0, 0, 520);
  g.addColorStop(0, mix('#7ec8e3', '#2c2a5e', day));
  g.addColorStop(0.6, mix('#cdeffd', '#e86a92', day));
  g.addColorStop(1, mix('#fff3c4', '#ff9e57', day));
  ctx.fillStyle = g; ctx.fillRect(0, 0, PANEL_X, H);
  const sunX = lerp(180, 880, day), sunY = 330 - Math.sin(day * Math.PI) * 230;
  ctx.fillStyle = 'rgba(255,214,90,.35)'; ctx.beginPath(); ctx.arc(sunX, sunY, 58, 0, 6.29); ctx.fill();
  ctx.fillStyle = '#ffd65a'; ctx.beginPath(); ctx.arc(sunX, sunY, 34, 0, 6.29); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,.85)';
  for (let i = 0; i < 6; i++) {
    const cx = ((i * 190 + w.t * (6 + i * 2)) % 1150) - 60, cy = 60 + (i % 3) * 52;
    for (const [dx, dy, r] of [[0, 0, 30], [34, 6, 22], [-34, 8, 20]]) { ctx.beginPath(); ctx.arc(cx + dx, cy + dy, r, 0, 6.29); ctx.fill(); }
  }
  // distant islands + lighthouse
  ctx.fillStyle = mix('#5b8a72', '#3a3358', day);
  ctx.beginPath(); ctx.moveTo(560, waterY(0)); ctx.quadraticCurveTo(680, 380, 800, waterY(0)); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(820, waterY(0)); ctx.quadraticCurveTo(920, 410, PANEL_X, waterY(0)); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#f4f1e6'; ctx.fillRect(688, 372, 16, 52);
  ctx.fillStyle = '#e4572e'; ctx.fillRect(688, 386, 16, 10); ctx.fillRect(685, 362, 22, 12);
  if (day > 0.55) { ctx.fillStyle = 'rgba(255,240,170,.5)'; ctx.beginPath(); ctx.moveTo(696, 368); ctx.lineTo(560, 430); ctx.lineTo(560, 470); ctx.closePath(); ctx.fill(); }
}

function drawWater(ctx, w) {
  const tide = tideStage(w), y = waterY(tide);
  const g = ctx.createLinearGradient(0, y, 0, H);
  g.addColorStop(0, 'rgba(46,160,190,.88)'); g.addColorStop(0.35, 'rgba(18,105,150,.94)'); g.addColorStop(1, '#0a2e52');
  ctx.fillStyle = g; ctx.fillRect(0, y, PANEL_X, H - y);
  // zone labels + seabed
  ctx.fillStyle = 'rgba(10,46,82,.55)';
  ctx.beginPath(); ctx.moveTo(0, H); ctx.lineTo(0, 720); ctx.quadraticCurveTo(420, 660, 700, 730); ctx.quadraticCurveTo(880, 770, PANEL_X, 740); ctx.lineTo(PANEL_X, H); ctx.closePath(); ctx.fill();
  for (const [label, x] of [['SHALLOWS', 470], ['REEF', 700], ['THE DEEP', 905]])
    text(ctx, label, x, H - 26, 17, 'rgba(255,255,255,.5)', 'center');
  // coral + kelp
  for (let i = 0; i < 9; i++) {
    const x = 600 + i * 42, sway = Math.sin(w.t * 1.4 + i) * 7;
    ctx.strokeStyle = i % 2 ? '#2e9e6b' : '#e85d75'; ctx.lineWidth = 6; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x, 745); ctx.quadraticCurveTo(x + sway, 700, x + sway * 1.8, 662 - (i % 3) * 16); ctx.stroke();
  }
  // ambient fish under the surface
  for (const a of w.ambient) drawFish(ctx, a.x, y + a.depth, a.kind.size * 0.85, a.dir, a.kind, w.t + a.ph, 0.82);
  // surface waves + flood line glow
  ctx.strokeStyle = 'rgba(255,255,255,.75)'; ctx.lineWidth = 3; ctx.beginPath();
  for (let x = 0; x <= PANEL_X; x += 14) ctx.lineTo(x, y + Math.sin(x * 0.045 + w.t * 2.6) * 3.5);
  ctx.stroke();
  if (tide >= 2) {
    ctx.fillStyle = 'rgba(255,210,62,.16)'; ctx.fillRect(330, y, 520, 46);
    text(ctx, '★ FLOOD LINE — GOLD KOI RIDE HERE ★', 590, y + 24, 18, '#ffe27a', 'center');
  }
}

function drawPier(ctx, w) {
  const tide = tideStage(w);
  // posts + decks, low to high; flooded decks sit under the surface
  for (let i = 0; i < SPOTS.length; i++) {
    const s = SPOTS[i], flooded = spotFlooded(w, i);
    ctx.fillStyle = '#6b4a2f';
    for (const dx of [-64, 64]) ctx.fillRect(s.x + dx - 7, s.deckY, 14, H - s.deckY);
    ctx.fillStyle = flooded ? '#4e3a28' : '#9a6b40';
    rr(ctx, s.x - 92, s.deckY, 184, 18, 5); ctx.fill();
    ctx.fillStyle = 'rgba(0,0,0,.18)';
    for (let px = s.x - 80; px < s.x + 85; px += 24) ctx.fillRect(px, s.deckY + 2, 3, 14);
    const labelY = Math.min(s.deckY - 16, waterY(tide) - 14);
    text(ctx, flooded ? s.name.toUpperCase() + ' FLOODED!' : s.name.toUpperCase() + ' [' + (i + 1) + ']',
      s.x + (i === 0 ? -6 : i === 1 ? 58 : 0), i === 2 ? s.deckY - 18 : labelY, 15, flooded ? '#ff8a7a' : '#173a4d', 'center');
    if (i === w.spot && w.phase !== 'title') {
      ctx.strokeStyle = '#ffd23e'; ctx.lineWidth = 3; rr(ctx, s.x - 92, s.deckY - 2, 184, 22, 6); ctx.stroke();
    }
  }
  // stairs to the tower
  ctx.fillStyle = '#7d5836';
  for (let i = 0; i < 5; i++) ctx.fillRect(196 + i * 4, 352 + i * 15, 44, 8);
}

function drawFisher(ctx, w) {
  const s = SPOTS[w.spot], x = s.x, y = s.deckY;
  const bend = w.phase === 'reeling' ? Math.min(46, w.tension * 0.45) : w.charging ? w.power * 22 : 6;
  // legs, coat, head, hat
  ctx.strokeStyle = '#2c3e50'; ctx.lineWidth = 11; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x, y - 52); ctx.lineTo(x - 13, y - 2); ctx.moveTo(x, y - 52); ctx.lineTo(x + 15, y - 2); ctx.stroke();
  ctx.fillStyle = '#e4572e'; rr(ctx, x - 17, y - 102, 36, 56, 12); ctx.fill();
  ctx.fillStyle = '#ffd23e'; ctx.fillRect(x - 17, y - 62, 36, 9);
  ctx.fillStyle = '#f2c49b'; ctx.beginPath(); ctx.arc(x + 3, y - 118, 16, 0, 6.29); ctx.fill();
  ctx.fillStyle = '#173a4d'; ctx.beginPath(); ctx.ellipse(x + 3, y - 130, 24, 7, 0, 0, 6.29); ctx.fill();
  rr(ctx, x - 11, y - 148, 28, 20, 6); ctx.fill();
  ctx.fillStyle = '#10202e'; ctx.beginPath(); ctx.arc(x + 12, y - 118, 2.6, 0, 6.29); ctx.fill();
  // rod: grip at hands, tip bends toward the fish
  const gripX = x + 26, gripY = y - 84, tipX = x + 150, tipY = y - 168 + bend;
  ctx.strokeStyle = '#f2c49b'; ctx.lineWidth = 9;
  ctx.beginPath(); ctx.moveTo(x + 12, y - 88); ctx.lineTo(gripX, gripY); ctx.stroke();
  ctx.strokeStyle = '#5b3a1e'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(x - 6, y - 66);
  ctx.quadraticCurveTo(x + 84, y - 150 + bend * 0.4, tipX, tipY); ctx.stroke();
  ctx.fillStyle = '#c0c8d0'; ctx.beginPath(); ctx.arc(gripX + 4, gripY + 8, 8, 0, 6.29); ctx.fill();
  return { tipX, tipY };
}

function drawLineAndFish(ctx, w, tip) {
  const tide = tideStage(w), wy = waterY(tide);
  let end = null;
  if (w.phase === 'flying' || w.phase === 'waiting' || w.phase === 'bite') end = { x: w.bobber.x, y: w.bobber.y };
  if (w.phase === 'reeling') {
    const fx = fishX(w), leap = w.surge > 0 ? Math.sin(w.t * 14) * 26 - 18 : Math.sin(w.t * 5) * 8;
    end = { x: fx, y: wy + 26 + leap };
    drawFish(ctx, fx, end.y, w.fish.size * 1.25, -1, w.fish, w.t);
    text(ctx, w.fish.name + (w.surge > 0 ? ' — SURGING!' : ''), fx, end.y - 52, 21, w.surge > 0 ? '#ff6b5e' : '#ffffff', 'center');
  }
  if (w.phase === 'aim' && w.charging) {
    // cast preview arc
    ctx.strokeStyle = 'rgba(255,255,255,.65)'; ctx.setLineDash([6, 8]); ctx.lineWidth = 3; ctx.beginPath();
    const spot = SPOTS[w.spot], reach = spot.reach * (w.gear.rod ? 1.22 : 1);
    const landX = spot.x + 150 + w.power * 620 * reach;
    ctx.moveTo(tip.tipX, tip.tipY);
    ctx.quadraticCurveTo((tip.tipX + landX) / 2, tip.tipY - 190, landX, wy); ctx.stroke(); ctx.setLineDash([]);
    ctx.strokeStyle = '#ffd23e'; ctx.beginPath(); ctx.arc(landX, wy, 15 + Math.sin(w.t * 6) * 3, 0, 6.29); ctx.stroke();
  }
  if (end) {
    ctx.strokeStyle = 'rgba(255,255,255,.92)'; ctx.lineWidth = 2.2; ctx.beginPath();
    ctx.moveTo(tip.tipX, tip.tipY);
    ctx.quadraticCurveTo((tip.tipX + end.x) / 2, Math.min(tip.tipY, end.y) + 42, end.x, end.y); ctx.stroke();
    if (w.phase !== 'reeling') {
      ctx.fillStyle = '#e63946'; ctx.beginPath(); ctx.arc(end.x, end.y - 4, 8, Math.PI, 0); ctx.fill();
      ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(end.x, end.y - 4, 8, 0, Math.PI); ctx.fill();
    }
    if (w.phase === 'bite') text(ctx, '!', end.x, end.y - 46, 54, '#ffd23e', 'center');
  }
  for (const s of w.splashes) {
    ctx.fillStyle = 'rgba(255,255,255,.85)';
    ctx.beginPath(); ctx.arc(s.x + s.vx * (0.6 - s.life), s.y + s.vy * (0.6 - s.life) + 190 * (0.6 - s.life) ** 2, 3.2, 0, 6.29); ctx.fill();
  }
  if (w.phase === 'caught' && w.caught) {
    const s = SPOTS[w.spot];
    drawFish(ctx, s.x + 92, s.deckY - 120 + Math.sin(w.t * 10) * 6, 1.35, -1,
      { body: w.caught.gold ? '#ffd23e' : '#e85d75', fin: '#a8324a', gold: w.caught.gold }, w.t);
    text(ctx, '+' + w.caught.value + 'c', s.x + 92, s.deckY - 172, 30, '#ffd23e', 'center');
  }
}

function drawPanel(ctx, w) {
  ctx.fillStyle = '#12283c'; ctx.fillRect(PANEL_X, 0, W - PANEL_X, H);
  ctx.fillStyle = '#0c1d2e'; ctx.fillRect(PANEL_X, 0, 6, H);
  const x = PANEL_X + 24;
  text(ctx, 'TIDEBOUND', x, 42, 34, '#ffd23e');
  text(ctx, 'the tide drowns your spots', x, 72, 16, '#9fc6dd', 'left', 600);
  text(ctx, 'gold koi ride the flood line', x, 94, 16, '#9fc6dd', 'left', 600);
  // clock + tide meter
  const mm = Math.floor(w.dayLeft / 60), ss = String(Math.floor(w.dayLeft % 60)).padStart(2, '0');
  text(ctx, '☀ ' + mm + ':' + ss + ' to dusk', x, 132, 23, '#ffffff');
  text(ctx, 'TIDE', x, 166, 15, '#9fc6dd');
  for (let i = 0; i < 5; i++) {
    ctx.fillStyle = i <= tideStage(w) ? '#2ea0be' : '#23405a';
    rr(ctx, x + 52 + i * 36, 156, 30, 18, 4); ctx.fill();
  }
  text(ctx, 'COINS ' + w.coins + 'c / ' + GOAL_COINS + 'c', x, 202, 22, w.coins >= GOAL_COINS ? '#7fe07a' : '#ffd23e');
  ctx.fillStyle = '#23405a'; rr(ctx, x, 218, 232, 13, 6); ctx.fill();
  ctx.fillStyle = '#ffd23e'; rr(ctx, x, 218, 232 * Math.min(1, w.coins / GOAL_COINS), 13, 6); ctx.fill();
  text(ctx, 'CATCHES: ' + w.log.length, x, 256, 20, '#ffffff');
  // day log — what the day was worth
  ctx.fillStyle = '#18344e'; rr(ctx, x - 8, 274, 248, 196, 10); ctx.fill();
  text(ctx, 'DAY LOG', x + 4, 294, 16, '#9fc6dd');
  if (!w.log.length) text(ctx, 'nothing caught yet…', x + 4, 326, 16, '#6f93ad', 'left', 600);
  w.log.slice(0, 6).forEach((e, i) => {
    text(ctx, (e.gold ? '★ ' : '') + e.name, x + 4, 322 + i * 25, 16, e.gold ? '#ffd23e' : '#e8f4fb', 'left', 700);
    text(ctx, e.kg + 'kg  ' + e.value + 'c', x + 228, 322 + i * 25, 15, '#9fc6dd', 'right', 600);
  });
  // shop
  text(ctx, 'SHOP — click gear to buy', x, 492, 18, '#ffffff');
  GEAR.forEach((g, i) => {
    const y = 534 + i * 56, owned = w.gear[g.id];
    ctx.fillStyle = owned ? '#1d4a34' : w.coins >= g.cost ? '#274b6b' : '#18344e';
    rr(ctx, x - 8, y - 22, 248, 48, 9); ctx.fill();
    text(ctx, g.name + (owned ? '  ✓' : '  ' + g.cost + 'c'), x + 4, y - 6, 17, owned ? '#7fe07a' : '#ffffff');
    text(ctx, g.desc, x + 4, y + 14, 13.5, '#9fc6dd', 'left', 600);
  });
  text(ctx, 'HOLD click/SPACE: cast + reel', x, 716, 15, '#9fc6dd', 'left', 600);
  text(ctx, '1/2/3 spot · B shop · R restart', x, 740, 15, '#9fc6dd', 'left', 600);
  text(ctx, 'Release when the fish surges!', x, 764, 15, '#ffb3a7', 'left', 700);
}

function drawHud(ctx, w) {
  if (w.phase === 'aim') {
    text(ctx, w.charging ? 'RELEASE TO CAST!' : 'HOLD click / SPACE to charge your cast', 500, 44, 26, '#173a4d', 'center');
    ctx.fillStyle = 'rgba(18,40,60,.75)'; rr(ctx, 350, 64, 300, 20, 9); ctx.fill();
    ctx.fillStyle = w.power > 0.82 ? '#ff6b5e' : '#ffd23e'; rr(ctx, 354, 68, 292 * w.power, 12, 6); ctx.fill();
    text(ctx, 'CAST POWER', 500, 100, 14, '#173a4d', 'center');
  }
  if (w.phase === 'reeling') {
    const cap = w.gear.line ? 135 : 100;
    text(ctx, w.surge > 0 ? 'SURGE — RELEASE!' : 'HOLD to reel…', 500, 44, 30, w.surge > 0 ? '#d63a2e' : '#173a4d', 'center');
    ctx.fillStyle = 'rgba(18,40,60,.8)'; rr(ctx, 320, 66, 360, 24, 10); ctx.fill();
    ctx.fillStyle = w.tension > cap * 0.78 ? '#ff3b30' : w.tension > cap * 0.5 ? '#ffb340' : '#37c978';
    rr(ctx, 324, 70, 352 * Math.min(1, w.tension / cap), 16, 7); ctx.fill();
    text(ctx, 'LINE TENSION', 500, 106, 14, '#173a4d', 'center');
    text(ctx, 'distance ' + Math.max(0, Math.round(w.distance)) + 'm', 500, 130, 17, '#173a4d', 'center');
  }
  if (w.message && w.msgTimer > 0 && w.phase !== 'title') {
    ctx.fillStyle = 'rgba(18,40,60,.82)'; const tw = ctx.measureText(w.message).width;
    rr(ctx, 500 - Math.max(210, tw / 2 + 30), H - 64, Math.max(420, tw + 60), 42, 12); ctx.fill();
    text(ctx, w.message, 500, H - 42, 19, '#ffffff', 'center', 700);
  }
}

export function draw(ctx, w) {
  ctx.save();
  if (w.shake > 0) ctx.translate(Math.sin(w.t * 60) * 4 * w.shake, Math.cos(w.t * 52) * 3 * w.shake);
  drawSky(ctx, w); drawWater(ctx, w); drawPier(ctx, w);
  const tip = drawFisher(ctx, w);
  drawLineAndFish(ctx, w, tip);
  ctx.restore();
  drawPanel(ctx, w); drawHud(ctx, w);
  if (w.phase === 'title') {
    ctx.fillStyle = 'rgba(10,30,48,.45)'; ctx.fillRect(0, 0, PANEL_X, H);
    text(ctx, 'TIDEBOUND', 500, 210, 92, '#ffd23e', 'center');
    text(ctx, 'The tide drowns your fishing spots, one by one.', 500, 272, 27, '#ffffff', 'center', 700);
    text(ctx, 'Gold koi worth 120c ride the flood line. Earn ' + GOAL_COINS + 'c before dusk (90s).', 500, 308, 23, '#cdeffd', 'center', 600);
    text(ctx, 'HOLD to cast · hook the bite · HOLD to reel, RELEASE on the surge', 500, 356, 21, '#ffffff', 'center', 600);
    text(ctx, '1/2/3 move spot · B shop · click to start', 500, 392, 21, '#ffd23e', 'center', 700);
  }
  if (w.over) {
    ctx.fillStyle = 'rgba(10,24,44,.62)'; ctx.fillRect(0, 0, PANEL_X, H);
    text(ctx, w.won ? 'DUSK — GOAL BEATEN!' : 'DUSK — THE TIDE WINS', 500, 250, 58, w.won ? '#7fe07a' : '#ffb3a7', 'center');
    text(ctx, w.log.length + ' fish caught · day worth ' + w.coins + 'c of ' + GOAL_COINS + 'c goal', 500, 312, 27, '#ffffff', 'center', 700);
    const best = w.log.reduce((a, e) => (!a || e.value > a.value ? e : a), null);
    if (best) text(ctx, 'Best catch: ' + best.name + ' ' + best.kg + 'kg (' + best.value + 'c)', 500, 352, 23, '#ffd23e', 'center', 600);
    text(ctx, 'Press R or click to fish another day', 500, 404, 22, '#cdeffd', 'center', 600);
  }
}
