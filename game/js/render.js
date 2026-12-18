'use strict';
/* render.js — all canvas drawing: the lantern-lit court, rarity-framed
   cards with colour-and-shape keyword badges, hero panels, battle log,
   keyword legend, threat readout, animation frames (card slides,
   attack lunges, spark bursts) and the victory celebration.
   Layout helpers live here too so input hit-testing matches pixels. */

/* ---------- layout ---------- */
var END_BTN = {x:1112, y:556, w:140, h:56};
var PLAY_BTN = {x:490, y:492, w:300, h:60};
var ENEMY_BOARD_Y = 118, PLAYER_BOARD_Y = 298;

function handRects(g){
  var n = g.player.hand.length, cw = 122, ch = 170, gap = 10;
  var total = n * cw + Math.max(0, n - 1) * gap;
  var x0 = Math.max(300, (W - total) / 2 + 60), y = H - ch - 14;
  var out = [];
  for (var i = 0; i < n; i++) out.push({x:x0 + i * (cw + gap), y:y, w:cw, h:ch});
  return out;
}
function boardRects(side, top){
  var n = side.board.length, cw = 112, ch = 140, gap = 14;
  var total = n * cw + Math.max(0, n - 1) * gap;
  var x0 = (W - total) / 2;
  var out = [];
  for (var i = 0; i < n; i++) out.push({x:x0 + i * (cw + gap), y:top, w:cw, h:ch});
  return out;
}

/* ---------- small drawing helpers ---------- */
function rr(ctx, x, y, w, h, r){
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y); ctx.arcTo(x + w, y, x + w, y + r, r);
  ctx.lineTo(x + w, y + h - r); ctx.arcTo(x + w, y + h, x + w - r, y + h, r);
  ctx.lineTo(x + r, y + h); ctx.arcTo(x, y + h, x, y + h - r, r);
  ctx.lineTo(x, y + r); ctx.arcTo(x, y, x + r, y, r);
  ctx.closePath();
}
function text(ctx, s, x, y, size, color, align, bold, serif){
  ctx.font = (bold ? 'bold ' : '') + size + 'px ' + (serif ? 'Georgia, serif' : 'Verdana, sans-serif');
  ctx.fillStyle = color; ctx.textAlign = align || 'left';
  ctx.fillText(s, x, y);
}
function circle(ctx, x, y, r, fill, stroke, lw){
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
  if (fill){ ctx.fillStyle = fill; ctx.fill(); }
  if (stroke){ ctx.strokeStyle = stroke; ctx.lineWidth = lw || 2; ctx.stroke(); }
}
function diamond(ctx, cx, cy, s, fill){
  ctx.beginPath();
  ctx.moveTo(cx, cy - s); ctx.lineTo(cx + s * 0.7, cy);
  ctx.lineTo(cx, cy + s); ctx.lineTo(cx - s * 0.7, cy);
  ctx.closePath(); ctx.fillStyle = fill; ctx.fill();
}

function drawIcon(ctx, icon, cx, cy, s, color){
  ctx.save();
  ctx.strokeStyle = color; ctx.fillStyle = color; ctx.lineWidth = Math.max(2, s * 0.09);
  if (icon === 'flame'){
    ctx.beginPath();
    ctx.moveTo(cx, cy - s);
    ctx.lineTo(cx + s * 0.62, cy + s * 0.25);
    ctx.lineTo(cx + s * 0.34, cy + s * 0.25);
    ctx.lineTo(cx + s * 0.5, cy + s * 0.85);
    ctx.lineTo(cx - s * 0.5, cy + s * 0.85);
    ctx.lineTo(cx - s * 0.34, cy + s * 0.25);
    ctx.lineTo(cx - s * 0.62, cy + s * 0.25);
    ctx.closePath(); ctx.fill();
    circle(ctx, cx, cy + s * 0.45, s * 0.24, '#ffe9b0');
  } else if (icon === 'moon'){
    circle(ctx, cx, cy, s * 0.72, color);
    circle(ctx, cx + s * 0.34, cy - s * 0.22, s * 0.6, 'rgba(20,16,31,0.92)');
  } else if (icon === 'lantern'){
    rr(ctx, cx - s * 0.5, cy - s * 0.62, s, s * 1.3, s * 0.22); ctx.stroke();
    circle(ctx, cx, cy + s * 0.05, s * 0.3, '#ffe9b0');
    ctx.beginPath(); ctx.moveTo(cx, cy - s * 0.62); ctx.lineTo(cx, cy - s * 0.95); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx - s * 0.5, cy + s * 0.68); ctx.lineTo(cx + s * 0.5, cy + s * 0.68); ctx.stroke();
  } else if (icon === 'shield'){
    ctx.beginPath();
    ctx.moveTo(cx, cy - s * 0.9);
    ctx.lineTo(cx + s * 0.72, cy - s * 0.55);
    ctx.lineTo(cx + s * 0.72, cy + s * 0.2);
    ctx.lineTo(cx, cy + s * 0.95);
    ctx.lineTo(cx - s * 0.72, cy + s * 0.2);
    ctx.lineTo(cx - s * 0.72, cy - s * 0.55);
    ctx.closePath(); ctx.fill();
    circle(ctx, cx, cy - s * 0.05, s * 0.26, '#ffe9b0');
  } else if (icon === 'sword'){
    ctx.beginPath();
    ctx.moveTo(cx + s * 0.75, cy - s * 0.9);
    ctx.lineTo(cx - s * 0.35, cy + s * 0.45);
    ctx.lineTo(cx - s * 0.62, cy + s * 0.18);
    ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(cx - s * 0.15, cy + s * 0.72); ctx.lineTo(cx - s * 0.72, cy + s * 0.15); ctx.stroke();
    circle(ctx, cx - s * 0.72, cy + s * 0.82, s * 0.16, color);
  } else if (icon === 'wave'){
    for (var i = -1; i <= 1; i++){
      ctx.beginPath();
      ctx.moveTo(cx - s * 0.85, cy + i * s * 0.42);
      ctx.lineTo(cx - s * 0.3, cy + i * s * 0.42 - s * 0.3);
      ctx.lineTo(cx + s * 0.25, cy + i * s * 0.42);
      ctx.lineTo(cx + s * 0.85, cy + i * s * 0.42 - s * 0.3);
      ctx.stroke();
    }
  } else if (icon === 'star'){
    ctx.beginPath();
    for (var k = 0; k < 10; k++){
      var ang = -Math.PI / 2 + k * Math.PI / 5;
      var rad = k % 2 === 0 ? s * 0.92 : s * 0.4;
      var px = cx + Math.cos(ang) * rad, py = cy + Math.sin(ang) * rad;
      if (k === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath(); ctx.fill();
  } else if (icon === 'eye'){
    ctx.beginPath(); ctx.ellipse(cx, cy, s * 0.9, s * 0.52, 0, 0, Math.PI * 2); ctx.stroke();
    circle(ctx, cx, cy, s * 0.3, color);
  } else if (icon === 'bolt'){
    ctx.beginPath();
    ctx.moveTo(cx + s * 0.25, cy - s);
    ctx.lineTo(cx - s * 0.55, cy + s * 0.15);
    ctx.lineTo(cx - s * 0.02, cy + s * 0.15);
    ctx.lineTo(cx - s * 0.3, cy + s);
    ctx.lineTo(cx + s * 0.6, cy - s * 0.18);
    ctx.lineTo(cx + s * 0.05, cy - s * 0.18);
    ctx.closePath(); ctx.fill();
  } else if (icon === 'trophy'){
    ctx.beginPath();
    ctx.moveTo(cx - s * 0.62, cy - s * 0.8);
    ctx.lineTo(cx + s * 0.62, cy - s * 0.8);
    ctx.lineTo(cx + s * 0.45, cy + s * 0.1);
    ctx.lineTo(cx + s * 0.14, cy + s * 0.35);
    ctx.lineTo(cx + s * 0.14, cy + s * 0.62);
    ctx.lineTo(cx + s * 0.5, cy + s * 0.62);
    ctx.lineTo(cx + s * 0.5, cy + s * 0.9);
    ctx.lineTo(cx - s * 0.5, cy + s * 0.9);
    ctx.lineTo(cx - s * 0.5, cy + s * 0.62);
    ctx.lineTo(cx - s * 0.14, cy + s * 0.62);
    ctx.lineTo(cx - s * 0.14, cy + s * 0.35);
    ctx.lineTo(cx - s * 0.45, cy + s * 0.1);
    ctx.closePath(); ctx.fill();
    drawIcon(ctx, 'star', cx, cy - s * 0.32, s * 0.3, '#7a4a12');
  }
  ctx.restore();
}

/* ---------- cards ---------- */
function drawKeywordBadge(ctx, kw, cx, cy, scale){
  var def = KEYWORDS[kw]; if (!def) return;
  var w = 52 * scale, h = 18 * scale;
  rr(ctx, cx - w / 2, cy - h / 2, w, h, h / 2);
  ctx.fillStyle = def.color; ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 1.2; ctx.stroke();
  drawIcon(ctx, def.shape, cx - w / 2 + 11 * scale, cy, 6.5 * scale, '#ffffff');
  text(ctx, def.label, cx + 6 * scale, cy + 3.5 * scale, 9.5 * scale, '#ffffff', 'center', true);
}

function drawCard(ctx, c, x, y, w, h, opts){
  opts = opts || {};
  var playable = opts.playable, selected = opts.selected, ready = opts.ready;
  var rar = rarityOf(c);
  /* glow for playable / ready, then shadow and body */
  if ((playable || ready) && !opts.dim){
    ctx.globalAlpha = 0.35;
    rr(ctx, x - 6, y - 6, w + 12, h + 12, 16);
    ctx.fillStyle = ready ? '#8be28b' : '#ffd76a'; ctx.fill();
    ctx.globalAlpha = 1;
  }
  ctx.globalAlpha = 0.45; rr(ctx, x + 4, y + 6, w, h, 12);
  ctx.fillStyle = '#000000'; ctx.fill(); ctx.globalAlpha = 1;
  var grad = ctx.createLinearGradient(x, y, x, y + h);
  grad.addColorStop(0, '#41335f'); grad.addColorStop(1, '#241c38');
  rr(ctx, x, y, w, h, 12); ctx.fillStyle = grad; ctx.fill();
  /* rarity frame: thicker and brighter as rarity climbs */
  ctx.strokeStyle = selected ? '#ffffff' : rar.frame;
  ctx.lineWidth = selected ? 4.5 : (rar.gems >= 2 ? 3.5 : 2.5); ctx.stroke();
  rr(ctx, x + 3.5, y + 3.5, w - 7, h - 7, 10);
  ctx.strokeStyle = 'rgba(255,233,176,0.35)'; ctx.lineWidth = 1; ctx.stroke();
  for (var gi = 0; gi < rar.gems; gi++)
    diamond(ctx, x + w / 2 + (gi - (rar.gems - 1) / 2) * 14, y + 2, 5, rar.gem);
  /* art window with halo behind the icon */
  var artH = h * 0.3;
  var ag = ctx.createLinearGradient(x, y, x, y + artH + 14);
  ag.addColorStop(0, c.hue); ag.addColorStop(1, '#241c38');
  rr(ctx, x + 7, y + 7, w - 14, artH, 9); ctx.fillStyle = ag; ctx.fill();
  ctx.strokeStyle = 'rgba(255,233,176,0.55)'; ctx.lineWidth = 1.5; ctx.stroke();
  circle(ctx, x + w / 2, y + 7 + artH / 2, Math.min(w, h) * 0.21, 'rgba(255,233,176,0.28)');
  drawIcon(ctx, c.icon, x + w / 2, y + 7 + artH / 2, Math.min(w, h) * 0.2, '#ffe9b0');
  /* name and type */
  var nameSize = c.name.length > 13 ? 11 : (c.name.length > 11 ? 12 : (w > 110 ? 14.5 : 12.5));
  text(ctx, c.name, x + w / 2, y + artH + 25, nameSize, '#fff6e0', 'center', true, true);
  var typeLine = c.kind === 'spell' ? 'Lantern Spell' : 'Court Creature';
  text(ctx, typeLine, x + w / 2, y + artH + 41, 10.5, '#c4b2e8', 'center', false);
  /* rules text */
  var lines = c.text || [];
  for (var i = 0; i < lines.length; i++)
    text(ctx, lines[i], x + w / 2, y + artH + 55 + i * 12.5, w > 110 ? 11 : 10, '#e2d6f5', 'center', false);
  /* keyword badge, colour + shape, above the stat gems */
  if (c.kw) drawKeywordBadge(ctx, c.kw, x + w / 2, y + h - 17, w > 110 ? 1 : 0.92);
  /* cost gem, big enough to read shrunk */
  circle(ctx, x + 16, y + 16, 16, '#2e6fd8', '#d6e8ff', 2.5);
  text(ctx, String(c.cost), x + 16, y + 22.5, 19, '#ffffff', 'center', true);
  /* attack / health gems */
  if (c.kind === 'creature'){
    circle(ctx, x + 17, y + h - 17, 17, '#c9403d', '#ffd2c8', 2.5);
    text(ctx, String(c.atk), x + 17, y + h - 10, 19, '#ffffff', 'center', true);
    var hurt = c.curHp < c.hp;
    circle(ctx, x + w - 17, y + h - 17, 17, hurt ? '#8c2f2c' : '#2e9e5f', '#d2f7de', 2.5);
    text(ctx, String(c.curHp), x + w - 17, y + h - 10, 19, hurt ? '#ffd0c8' : '#ffffff', 'center', true);
  }
  if (ready){
    rr(ctx, x + w - 56, y + 6, 50, 19, 9); ctx.fillStyle = '#2e7d4f'; ctx.fill();
    ctx.strokeStyle = '#b8f2c8'; ctx.lineWidth = 1.2; ctx.stroke();
    text(ctx, 'READY', x + w - 31, y + 20, 11, '#ffffff', 'center', true);
  }
  if (opts.dim){
    ctx.globalAlpha = 0.45; rr(ctx, x, y, w, h, 12);
    ctx.fillStyle = '#14101f'; ctx.fill(); ctx.globalAlpha = 1;
  }
}

function drawCardBack(ctx, x, y, w, h){
  rr(ctx, x, y, w, h, 9); ctx.fillStyle = '#4a2f3a'; ctx.fill();
  ctx.strokeStyle = '#c46a7d'; ctx.lineWidth = 2; ctx.stroke();
  rr(ctx, x + 6, y + 6, w - 12, h - 12, 7);
  ctx.strokeStyle = 'rgba(255,210,200,0.5)'; ctx.lineWidth = 1.5; ctx.stroke();
  drawIcon(ctx, 'moon', x + w / 2, y + h / 2, w * 0.24, '#e8b8c4');
}

/* ---------- panels ---------- */
function panel(ctx, x, y, w, h, title, titleColor){
  rr(ctx, x, y, w, h, 14);
  ctx.fillStyle = 'rgba(15,11,28,0.86)'; ctx.fill();
  ctx.strokeStyle = 'rgba(232,180,91,0.55)'; ctx.lineWidth = 1.5; ctx.stroke();
  if (title) text(ctx, title, x + 14, y + 24, 13, titleColor || '#e8b45b', 'left', true);
}

function drawHero(ctx, side, x, y, isPlayer, g){
  var grad = ctx.createLinearGradient(x, y, x, y + 116);
  grad.addColorStop(0, isPlayer ? '#54406e' : '#66344a');
  grad.addColorStop(1, '#241c38');
  rr(ctx, x, y, 236, 116, 14); ctx.fillStyle = grad; ctx.fill();
  ctx.strokeStyle = isPlayer ? '#ffd76a' : '#e88aa0'; ctx.lineWidth = 3; ctx.stroke();
  circle(ctx, x + 42, y + 46, 32, 'rgba(255,210,120,0.22)');
  drawIcon(ctx, isPlayer ? 'lantern' : 'moon', x + 42, y + 46, 26, '#ffe9b0');
  text(ctx, side.name, x + 80, y + 34, 20, '#fff6e0', 'left', true, true);
  text(ctx, side.title, x + 80, y + 54, 12, '#c4b2e8', 'left', false);
  /* life, large */
  circle(ctx, x + 96, y + 86, 17, '#c9403d', '#ffd2c8', 2.5);
  text(ctx, String(Math.max(0, side.life)), x + 96, y + 93, 19, '#ffffff', 'center', true);
  text(ctx, 'life', x + 118, y + 93, 12, '#e2d6f5', 'left', false);
  /* life bar */
  rr(ctx, x + 80, y + 62, 140, 7, 3); ctx.fillStyle = '#3a3350'; ctx.fill();
  var frac = Math.max(0, side.life) / side.maxLife;
  if (frac > 0){
    rr(ctx, x + 80, y + 62, Math.max(7, 140 * frac), 7, 3);
    ctx.fillStyle = frac > 0.35 ? '#57c46a' : '#e05a4e'; ctx.fill();
  }
  /* ember orbs */
  for (var i = 0; i < side.maxEnergy; i++){
    var ox = x + 166 + (i % 5) * 14, oy = y + 90 + Math.floor(i / 5) * 14;
    circle(ctx, ox, oy, 6, i < side.energy ? '#57a8ff' : '#3a3350', '#bcd6ff', 1);
  }
  if (side.maxEnergy > 0)
    text(ctx, 'ember ' + side.energy + '/' + side.maxEnergy, x + 224, y + 76, 11, '#9fc6ff', 'right', true);
  text(ctx, 'deck ' + side.deck.length + ' · hand ' + side.hand.length,
       x + 14, y + 112, 11, '#a794cc', 'left', false);
}

function drawThreatPanel(ctx, g){
  var t = threatReport(g);
  panel(ctx, 1046, 22, 214, 116, 'HERALD THREAT', t.lethal ? '#ff8a7a' : '#e8b45b');
  text(ctx, String(t.boardDamage), 1236, 62, 34, t.lethal ? '#ff8a7a' : '#ffd76a', 'right', true);
  text(ctx, 'damage', 1236, 80, 11, '#c4b2e8', 'right', false);
  drawIcon(ctx, 'sword', 1076, 56, 15, '#e8b45b');
  text(ctx, t.lines[1], 1060, 98, 12, '#e2d6f5', 'left', false);
  text(ctx, t.lines[3], 1060, 118, 12, t.lethal ? '#ff8a7a' : '#8be28b', 'left', true);
}

function wrapLine(s, max){
  var words = s.split(' '), lines = [], cur = '';
  words.forEach(function(wd){
    if ((cur + ' ' + wd).trim().length > max){ lines.push(cur.trim()); cur = wd; }
    else cur += ' ' + wd;
  });
  if (cur.trim()) lines.push(cur.trim());
  return lines;
}

function drawLogPanel(ctx, g){
  panel(ctx, 26, 152, 236, 196, 'BATTLE LOG');
  var y = 196;
  var entries = g.logLines.length ? g.logLines : [g.log];
  for (var i = 0; i < entries.length && y < 336; i++){
    var lines = wrapLine(entries[i], 30);
    for (var j = 0; j < lines.length && y < 336; j++){
      text(ctx, (j === 0 ? '› ' : '  ') + lines[j], 40, y, 12,
           i === 0 ? '#fff6e0' : '#a794cc', 'left', i === 0);
      y += 16;
    }
    y += 5;
  }
}

function drawLegendPanel(ctx, g){
  panel(ctx, 1046, 152, 214, 196, 'KEYWORDS');
  var keys = ['guard', 'swift', 'drain', 'surge'];
  keys.forEach(function(kw, i){
    var y = 196 + i * 40;
    drawKeywordBadge(ctx, kw, 1102, y - 5, 1);
    text(ctx, KEYWORDS[kw].blurb, 1060, y + 14, 11.5, '#c4b2e8', 'left', false);
  });
}

/* ---------- background ---------- */
function drawBackground(ctx, g, withTable){
  var grad = ctx.createLinearGradient(0, 0, 0, H);
  grad.addColorStop(0, '#241b40'); grad.addColorStop(0.5, '#33265a'); grad.addColorStop(1, '#1a1230');
  ctx.fillStyle = grad; ctx.fillRect(0, 0, W, H);
  ctx.globalAlpha = 0.16;
  for (var i = 0; i < 7; i++){
    var x = 70 + i * 180;
    rr(ctx, x, 40, 110, 640, 55); ctx.fillStyle = '#0f0b1c'; ctx.fill();
    ctx.strokeStyle = '#e8b45b'; ctx.lineWidth = 2; ctx.stroke();
  }
  ctx.globalAlpha = 1;
  /* hanging lanterns with warm halos */
  var spots = [[120, 70], [330, 46], [640, 58], [950, 46], [1160, 70]];
  spots.forEach(function(p){
    ctx.strokeStyle = 'rgba(232,180,91,0.6)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(p[0], 0); ctx.lineTo(p[0], p[1] - 22); ctx.stroke();
    circle(ctx, p[0], p[1], 44, 'rgba(255,190,90,0.13)');
    circle(ctx, p[0], p[1], 26, 'rgba(255,200,110,0.2)');
    drawIcon(ctx, 'lantern', p[0], p[1], 17, '#ffd76a');
  });
  /* drifting ember motes, deterministic so screenshots are stable */
  for (var m = 0; m < 46; m++){
    var mx = (m * 173 + ((g.frame || 0) * (1 + m % 3))) % W;
    var my = (m * 97 + 40) % H;
    ctx.globalAlpha = 0.25 + (m % 4) * 0.12;
    circle(ctx, mx, my, 1.6 + (m % 3), '#ffcf8a');
  }
  ctx.globalAlpha = 1;
  if (!withTable) return;
  /* table felt with a centre medallion */
  var tg = ctx.createLinearGradient(0, 104, 0, 452);
  tg.addColorStop(0, '#3a5578'); tg.addColorStop(1, '#2a3f5c');
  rr(ctx, 278, 104, 724, 348, 26); ctx.fillStyle = tg; ctx.fill();
  ctx.strokeStyle = 'rgba(255,215,106,0.55)'; ctx.lineWidth = 2.5; ctx.stroke();
  circle(ctx, 640, 278, 62, 'rgba(255,215,106,0.07)', 'rgba(255,215,106,0.28)', 2);
  drawIcon(ctx, 'lantern', 640, 278, 30, 'rgba(255,215,106,0.4)');
}

/* ---------- screens ---------- */
function drawTitle(ctx, g){
  drawBackground(ctx, g);
  text(ctx, 'EMBER COURT', W / 2, 140, 80, '#fff6e0', 'center', true, true);
  text(ctx, '—  L A N T E R N   D U E L  —', W / 2, 188, 25, '#ffd76a', 'center', true);
  text(ctx, 'A turn-based card duel for the last light in the court.',
       W / 2, 226, 17, '#e2d6f5', 'center', false);
  var show = ['fox', 'warden', 'dragon', 'witch', 'serpent'];
  show.forEach(function(id, i){
    var c = mkCard(id);
    drawCard(ctx, c, 346 + i * 122, 238 + Math.abs(i - 2) * 12, 112, 156, {playable:i === 2});
  });
  text(ctx, 'Spend ember energy to summon creatures and cast spells. Guard creatures',
       W / 2, 448, 15, '#c4b2e8', 'center', false);
  text(ctx, 'must be attacked first. Bring the Ash Herald from 24 life to zero.',
       W / 2, 470, 15, '#c4b2e8', 'center', false);
  var b = PLAY_BTN;
  rr(ctx, b.x, b.y, b.w, b.h, 16); ctx.fillStyle = '#c96a2e'; ctx.fill();
  ctx.strokeStyle = '#ffd76a'; ctx.lineWidth = 3; ctx.stroke();
  text(ctx, 'LIGHT THE LANTERN', W / 2, b.y + 39, 22, '#ffffff', 'center', true);
  text(ctx, 'Mouse or keys 1-8 · Space ends turn · M mutes',
       W / 2, 588, 14, '#a794cc', 'center', false);
}

/* animation offsets: a lunging creature slides toward its target and
   snaps back; a played card ghosts from hand to board. */
function lungeOffset(g, card){
  for (var i = 0; i < g.anims.length; i++){
    var a = g.anims[i];
    if (a.kind === 'lunge' && a.uid === card.uid){
      var p = Math.sin(Math.min(1, a.t / a.dur) * Math.PI);
      return {dx:0, dy:(a.fromPlayer ? -34 : 34) * p};
    }
  }
  return {dx:0, dy:0};
}
function drawAnims(ctx, g){
  g.anims.forEach(function(a){
    var p = Math.min(1, a.t / a.dur);
    if (a.kind === 'burst'){
      for (var i = 0; i < 14; i++){
        var ang = i / 14 * Math.PI * 2;
        var dist = 12 + p * 52;
        ctx.globalAlpha = 1 - p;
        circle(ctx, a.x + Math.cos(ang) * dist, a.y + Math.sin(ang) * dist * 0.72,
               3.5 * (1 - p) + 1, a.color);
      }
      ctx.globalAlpha = 1;
    } else if (a.kind === 'play' || a.kind === 'draw'){
      /* card sliding up from the hand toward the table, flipping in */
      var sx = 640, sy = a.fromPlayer === false ? 60 : 600;
      var tx = 640, ty = a.fromPlayer === false ? 188 : 368;
      if (a.kind === 'draw'){ sx = 1180; sy = 620; tx = 820; ty = 600; }
      var x = sx + (tx - sx) * p, y = sy + (ty - sy) * p - Math.sin(p * Math.PI) * 36;
      var flip = Math.abs(Math.cos(p * Math.PI));
      ctx.globalAlpha = 0.35 + 0.65 * p;
      if (flip < 0.45) drawCardBack(ctx, x - 28, y - 70, 56, 140);
      else drawCard(ctx, a.card, x - 56, y - 70, 112, 140, {playable:true});
      ctx.globalAlpha = 1;
    }
  });
}

function drawBattle(ctx, g){
  drawBackground(ctx, g, true);
  var sx = g.shake ? (Math.random() - 0.5) * g.shake : 0;
  ctx.save(); ctx.translate(sx, 0);
  drawHero(ctx, g.enemy, 26, 22, false, g);
  drawThreatPanel(ctx, g);
  drawLogPanel(ctx, g);
  drawLegendPanel(ctx, g);
  /* enemy hand backs */
  var n = g.enemy.hand.length, bw = 52, bh = 72;
  var x0 = (W - n * (bw + 8)) / 2 + 60;
  for (var i = 0; i < n; i++) drawCardBack(ctx, x0 + i * (bw + 8), 20, bw, bh);
  /* boards */
  var er = boardRects(g.enemy, ENEMY_BOARD_Y);
  g.enemy.board.forEach(function(c, i){
    var o = lungeOffset(g, c);
    drawCard(ctx, c, er[i].x + o.dx, er[i].y + o.dy, er[i].w, er[i].h,
             {selected: g.pendingSpell >= 0 || g.attacker >= 0});
  });
  if (!g.enemy.board.length)
    text(ctx, '— the Herald\'s court is empty —', W / 2, 192, 15, '#9d8fc4', 'center', false);
  var pr = boardRects(g.player, PLAYER_BOARD_Y);
  g.player.board.forEach(function(c, i){
    var o = lungeOffset(g, c);
    drawCard(ctx, c, pr[i].x + o.dx, pr[i].y + o.dy, pr[i].w, pr[i].h,
             {ready: c.ready && g.phase === 'player', selected: g.attacker === i});
  });
  if (!g.player.board.length)
    text(ctx, '— summon a creature from your hand —', W / 2, 372, 15, '#9d8fc4', 'center', false);
  /* centre log strip + turn */
  rr(ctx, 330, 262, 620, 30, 15); ctx.fillStyle = 'rgba(15,11,28,0.88)'; ctx.fill();
  ctx.strokeStyle = 'rgba(255,215,106,0.6)'; ctx.lineWidth = 1.5; ctx.stroke();
  text(ctx, g.log, W / 2, 282, 15, '#fff6e0', 'center', true);
  rr(ctx, 282, 262, 42, 30, 15); ctx.fillStyle = '#c96a2e'; ctx.fill();
  text(ctx, 'T' + g.turn, 303, 282, 15, '#ffffff', 'center', true);
  /* player hero + hand */
  drawHero(ctx, g.player, 26, 544, true, g);
  var hr = handRects(g);
  g.player.hand.forEach(function(c, i){
    var lift = (g.selected === i || g.pendingSpell === i) ? 20 : 0;
    drawCard(ctx, c, hr[i].x, hr[i].y - lift, hr[i].w, hr[i].h, {
      playable: c.cost <= g.player.energy && g.phase === 'player',
      selected: g.selected === i || g.pendingSpell === i,
      dim: c.cost > g.player.energy
    });
    text(ctx, String(i + 1), hr[i].x + hr[i].w / 2, hr[i].y - lift - 6, 11, '#a794cc', 'center', true);
  });
  var hint = g.pendingSpell >= 0 ? 'Choose a target for ' + g.player.hand[g.pendingSpell].name + ' (Esc cancels)' :
             g.attacker >= 0 ? 'Choose who ' + g.player.board[g.attacker].name + ' attacks (Esc cancels)' :
             'Click a glowing card to play it · click a READY creature to attack';
  text(ctx, hint, 640, 502, 14.5, '#c4b2e8', 'center', false);
  var b = END_BTN;
  rr(ctx, b.x, b.y, b.w, b.h, 14);
  ctx.fillStyle = g.phase === 'player' ? '#2e7d4f' : '#3a3350'; ctx.fill();
  ctx.strokeStyle = '#8be28b'; ctx.lineWidth = 2.5; ctx.stroke();
  text(ctx, 'END TURN', b.x + b.w / 2, b.y + 36, 19, '#ffffff', 'center', true);
  text(ctx, 'Space', b.x + b.w / 2, b.y + 76, 12, '#a794cc', 'center', false);
  drawAnims(ctx, g);
  g.floats.forEach(function(f){
    ctx.globalAlpha = Math.max(0, 1 - f.t / 60);
    text(ctx, f.text, f.x, f.y - f.t * 0.7, 26, f.color, 'center', true);
    ctx.globalAlpha = 1;
  });
  ctx.restore();
}

function drawConfetti(ctx, g){
  var colors = ['#ffd76a', '#e8833a', '#8be28b', '#7fb2e8', '#e88aa0', '#fff6e0'];
  for (var i = 0; i < 90; i++){
    var x = (i * 149 + 30) % W;
    var y = ((i * 83 + (g.frame || 0) * (2 + i % 3)) % (H + 40)) - 20;
    ctx.globalAlpha = 0.85;
    if (i % 3 === 0) diamond(ctx, x, y, 6, colors[i % colors.length]);
    else circle(ctx, x, y, 4, colors[i % colors.length]);
  }
  ctx.globalAlpha = 1;
}

function drawEnd(ctx, g, won){
  drawBattle(ctx, g);
  ctx.globalAlpha = 0.74; ctx.fillStyle = '#0f0b1c'; ctx.fillRect(0, 0, W, H);
  ctx.globalAlpha = 1;
  if (won){
    /* light rays behind the panel */
    for (var r = 0; r < 12; r++){
      var ang = r / 12 * Math.PI * 2 + (g.frame || 0) * 0.004;
      ctx.globalAlpha = 0.1;
      ctx.beginPath();
      ctx.moveTo(640, 330);
      ctx.lineTo(640 + Math.cos(ang) * 620, 330 + Math.sin(ang) * 620);
      ctx.lineTo(640 + Math.cos(ang + 0.14) * 620, 330 + Math.sin(ang + 0.14) * 620);
      ctx.closePath(); ctx.fillStyle = '#ffd76a'; ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
  rr(ctx, 330, 150, 620, 400, 24);
  var grad = ctx.createLinearGradient(0, 150, 0, 550);
  grad.addColorStop(0, won ? '#54406e' : '#54344a'); grad.addColorStop(1, '#241c38');
  ctx.fillStyle = grad; ctx.fill();
  ctx.strokeStyle = won ? '#ffd76a' : '#e88aa0'; ctx.lineWidth = 3.5; ctx.stroke();
  circle(ctx, W / 2, 232, 58, won ? 'rgba(255,215,106,0.25)' : 'rgba(232,138,160,0.18)');
  drawIcon(ctx, won ? 'trophy' : 'moon', W / 2, 232, 44, won ? '#ffd76a' : '#e8b8c4');
  text(ctx, won ? 'VICTORY' : 'THE LIGHT GOES OUT', W / 2, 338, won ? 56 : 42, '#fff6e0', 'center', true, true);
  text(ctx, won ? 'The Ash Herald bows. The court stays lit another night.'
                : 'The Herald takes the court. Relight, and duel again.',
       W / 2, 372, 16, '#e2d6f5', 'center', false);
  /* stat tiles */
  var tiles = [
    ['TURNS', g.turn], ['CARDS PLAYED', g.stats.played],
    ['DAMAGE DEALT', g.stats.dealt], ['DAMAGE TAKEN', g.stats.taken]
  ];
  tiles.forEach(function(tile, i){
    var x = 372 + i * 138;
    rr(ctx, x, 396, 124, 66, 12);
    ctx.fillStyle = 'rgba(15,11,28,0.7)'; ctx.fill();
    ctx.strokeStyle = 'rgba(255,215,106,0.45)'; ctx.lineWidth = 1.5; ctx.stroke();
    text(ctx, String(tile[1]), x + 62, 430, 28, '#ffd76a', 'center', true);
    text(ctx, tile[0], x + 62, 452, 10.5, '#c4b2e8', 'center', true);
  });
  text(ctx, 'Your life: ' + Math.max(0, g.player.life) + '    Herald life: ' + Math.max(0, g.enemy.life),
       W / 2, 492, 15, '#c4b2e8', 'center', false);
  rr(ctx, 490, 504, 300, 40, 14); ctx.fillStyle = '#c96a2e'; ctx.fill();
  ctx.strokeStyle = '#ffd76a'; ctx.lineWidth = 2.5; ctx.stroke();
  text(ctx, 'DUEL AGAIN  (Enter)', W / 2, 530, 19, '#ffffff', 'center', true);
  if (won) drawConfetti(ctx, g);
}

function draw(g, ctx){
  if (g.screen === 'title') drawTitle(ctx, g);
  else if (g.screen === 'victory') drawEnd(ctx, g, true);
  else if (g.screen === 'defeat') drawEnd(ctx, g, false);
  else drawBattle(ctx, g);
}
