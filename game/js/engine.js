'use strict';
/* engine.js — game state and rules: turns, energy, playing cards,
   combat, spells, fatigue and win/loss. No drawing, no input.
   Visual events are queued in g.anims / g.floats for render.js. */

function newSide(name, title, rng){
  return { name:name, title:title, life:24, maxLife:24, energy:0, maxEnergy:0,
           deck:buildDeck(rng), hand:[], board:[], fatigue:0 };
}

function newGame(seed){
  var rng = mulberry(seed == null ? (Date.now() % 2147483647) : seed);
  var g = {
    screen:'title', turn:0, phase:'player', rng:rng, muted:false, frame:0,
    player:newSide('You', 'the Lantern Keeper', rng),
    enemy:newSide('Ash Herald', 'keeper of the cold', rng),
    selected:-1, attacker:-1, pendingSpell:-1, hover:-1,
    log:'The court is lit. Your move, Keeper.', logLines:[],
    floats:[], anims:[], shake:0, winner:null,
    stats:{played:0, dealt:0, taken:0}
  };
  for (var i = 0; i < 4; i++){ drawFromDeck(g, g.player); drawFromDeck(g, g.enemy); }
  return g;
}

function setLog(g, msg){
  g.log = msg;
  g.logLines.unshift(msg);
  if (g.logLines.length > 5) g.logLines.length = 5;
}
function addFloat(g, x, y, text, color){
  g.floats.push({x:x, y:y, text:text, color:color, t:0});
}
function addAnim(g, anim){
  anim.t = anim.t || 0;
  anim.dur = anim.dur || 30;
  g.anims.push(anim);
}
function burstAt(g, x, y, color){
  addAnim(g, {kind:'burst', x:x, y:y, color:color || '#ffd76a', dur:36});
}

function drawFromDeck(g, side){
  if (side.deck.length === 0){
    side.fatigue++; side.life -= side.fatigue;
    addFloat(g, 150, side === g.player ? 560 : 60,
             '-' + side.fatigue + ' fatigue', '#e05a4e');
    checkEnd(g); return null;
  }
  if (side.hand.length >= 8){ side.deck.pop(); return null; }
  var c = side.deck.pop(); side.hand.push(c);
  if (side === g.player)
    addAnim(g, {kind:'draw', card:c, dur:26});
  return c;
}

function checkEnd(g){
  if (g.screen !== 'battle') return;
  if (g.enemy.life <= 0){ g.screen = 'victory'; g.winner = 'player'; g.frame = 0; }
  else if (g.player.life <= 0){ g.screen = 'defeat'; g.winner = 'enemy'; g.frame = 0; }
}

function startBattle(g){
  g.screen = 'battle'; g.turn = 1; g.phase = 'player';
  g.player.maxEnergy = 1; g.player.energy = 1;
  drawFromDeck(g, g.player);
  setLog(g, 'Turn 1 — play a card, then end your turn.');
}

function damageCreature(g, owner, idx, dmg){
  var c = owner.board[idx]; if (!c) return;
  c.curHp -= dmg;
  if (c.curHp <= 0){
    owner.board.splice(idx, 1);
    setLog(g, c.name + ' is snuffed out.');
  }
}

function playCard(g, side, handIdx, target){
  var c = side.hand[handIdx]; if (!c) return false;
  if (c.cost > side.energy) return false;
  if (c.kind === 'creature' && side.board.length >= 5) return false;
  side.energy -= c.cost;
  side.hand.splice(handIdx, 1);
  if (side === g.player) g.stats.played++;
  addAnim(g, {kind:'play', card:c, fromPlayer:side === g.player, dur:30});
  if (c.kind === 'creature'){
    c.curHp = c.hp; c.justPlayed = true;
    c.ready = (c.kw === 'swift');
    side.board.push(c);
    setLog(g, side.name + (side === g.player ? ' summon ' : ' summons ') + c.name + '.');
    if (c.kw === 'surge'){
      var foe = side === g.player ? g.enemy : g.player;
      if (foe.board.length){
        var ti = Math.floor(g.rng() * foe.board.length);
        setLog(g, c.name + ' surges into ' + foe.board[ti].name + '.');
        damageCreature(g, foe, ti, 1);
      } else { foe.life -= 1; setLog(g, c.name + ' surges at ' + foe.name + '.'); }
    }
  } else {
    castSpell(g, side, c, target);
  }
  checkEnd(g);
  return true;
}

function castSpell(g, side, c, target){
  var foe = side === g.player ? g.enemy : g.player;
  if (c.id === 'bolt'){
    if (target && target.hero){ foe.life -= 3; setLog(g, 'Ember Bolt strikes ' + foe.name + ' for 3.'); }
    else if (target && foe.board[target.idx]){
      setLog(g, 'Ember Bolt hits ' + foe.board[target.idx].name + ' for 3.');
      damageCreature(g, foe, target.idx, 3);
    } else if (target && side.board[target.idx]){
      setLog(g, 'Ember Bolt hits your ' + side.board[target.idx].name + ' for 3.');
      damageCreature(g, side, target.idx, 3);
    }
  } else if (c.id === 'blessing'){
    side.life = Math.min(side.maxLife, side.life + 5);
    drawFromDeck(g, side);
    setLog(g, 'Lantern Blessing restores ' + side.name + '.');
  } else if (c.id === 'starfall'){
    setLog(g, 'Starfall rains on the ' + (side === g.player ? 'Herald' : 'Keeper') + "'s court.");
    for (var i = foe.board.length - 1; i >= 0; i--) damageCreature(g, foe, i, 2);
  } else if (c.id === 'wind'){
    drawFromDeck(g, side); drawFromDeck(g, side);
    setLog(g, side.name + ' catch' + (side === g.player ? '' : 'es') + ' a second wind.');
  }
  checkEnd(g);
}

function attack(g, side, atkIdx, target){
  var foe = side === g.player ? g.enemy : g.player;
  var a = side.board[atkIdx]; if (!a || !a.ready) return false;
  var guards = foe.board.filter(function(c){ return c.kw === 'guard'; });
  if (guards.length && !(target && foe.board[target.idx] && foe.board[target.idx].kw === 'guard'))
    return false;
  a.ready = false;
  addAnim(g, {kind:'lunge', uid:a.uid, fromPlayer:side === g.player, dur:28});
  if (target && target.hero){
    foe.life -= a.atk;
    if (side === g.player) g.stats.dealt += a.atk; else g.stats.taken += a.atk;
    setLog(g, a.name + ' strikes ' + foe.name + ' for ' + a.atk + '.');
    addFloat(g, 150, foe === g.player ? 560 : 60, '-' + a.atk, '#e05a4e');
    burstAt(g, 150, foe === g.player ? 600 : 80, '#e8833a');
    g.shake = 6;
    if (a.kw === 'drain') side.life = Math.min(side.maxLife, side.life + a.atk);
  } else if (target && foe.board[target.idx]){
    var d = foe.board[target.idx];
    setLog(g, a.name + ' trades blows with ' + d.name + '.');
    var dAtk = d.atk;
    damageCreature(g, foe, target.idx, a.atk);
    var ai = side.board.indexOf(a);
    if (ai >= 0) damageCreature(g, side, ai, dAtk);
    if (a.kw === 'drain') side.life = Math.min(side.maxLife, side.life + a.atk);
  } else return false;
  checkEnd(g);
  return true;
}

function beginTurn(g, side){
  side.maxEnergy = Math.min(10, side.maxEnergy + 1);
  side.energy = side.maxEnergy;
  side.board.forEach(function(c){ c.ready = true; c.justPlayed = false; });
  drawFromDeck(g, side);
}

function endPlayerTurn(g){
  if (g.screen !== 'battle' || g.phase !== 'player') return;
  g.selected = -1; g.attacker = -1; g.pendingSpell = -1;
  g.phase = 'enemy';
  beginTurn(g, g.enemy);
  aiTurn(g);
  if (g.screen !== 'battle') return;
  g.turn++;
  g.phase = 'player';
  beginTurn(g, g.player);
  setLog(g, 'Turn ' + g.turn + ' — your move, Keeper.');
}
