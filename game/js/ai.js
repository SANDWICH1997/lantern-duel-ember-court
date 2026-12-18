'use strict';
/* ai.js — the Ash Herald opponent and the readable threat report.
   The Herald plays its biggest affordable card, removes high-attack
   creatures it can kill, hides behind Guard, and goes face when it
   smells lethal. threatReport() turns that into numbers the player
   (and a screenshot) can read and counter. */

function aiTurn(g){
  var ai = g.enemy, me = g.player, guard = 0;
  var acted = true;
  while (acted && guard++ < 12 && g.screen === 'battle'){
    acted = false;
    var best = -1, bestScore = -1;
    for (var i = 0; i < ai.hand.length; i++){
      var c = ai.hand[i];
      if (c.cost > ai.energy) continue;
      if (c.kind === 'creature' && ai.board.length >= 5) continue;
      var score = c.cost * 2 + (c.atk || 0);
      if (c.id === 'bolt' && me.life <= 3) score = 99;
      if (c.id === 'starfall' && me.board.length < 2) score = -1;
      if (c.id === 'blessing' && ai.life > 18) score = -1;
      if (score > bestScore){ bestScore = score; best = i; }
    }
    if (best >= 0){
      var card = ai.hand[best], target = null;
      if (card.id === 'bolt'){
        if (me.life <= 3) target = {hero:true};
        else {
          var ti = -1, tv = -1;
          me.board.forEach(function(mc, mi){
            if (mc.curHp <= 3 && mc.atk > tv){ tv = mc.atk; ti = mi; }
          });
          target = ti >= 0 ? {idx:ti} : {hero:true};
        }
      }
      if (playCard(g, ai, best, target)) acted = true;
    }
  }
  for (var b = 0; b < ai.board.length && g.screen === 'battle'; b++){
    var a = ai.board[b];
    if (!a.ready) continue;
    var guardIdx = -1;
    me.board.forEach(function(mc, mi){ if (mc.kw === 'guard' && guardIdx < 0) guardIdx = mi; });
    if (guardIdx >= 0){ attack(g, ai, b, {idx:guardIdx}); continue; }
    var killIdx = -1;
    me.board.forEach(function(mc, mi){
      if (mc.curHp <= a.atk && mc.atk >= 3 && killIdx < 0) killIdx = mi;
    });
    if (killIdx >= 0 && me.life > a.atk + 4) attack(g, ai, b, {idx:killIdx});
    else attack(g, ai, b, {hero:true});
  }
}

/* What the Herald threatens next turn: board damage already in play,
   plus a warning when that damage (or a bolt from hand range) is
   lethal. Shown on the table so every turn is a readable decision:
   race, trade, or hide behind a Guard. */
function threatReport(g){
  var boardDamage = 0;
  g.enemy.board.forEach(function(c){ boardDamage += c.atk; });
  var yourDamage = 0;
  g.player.board.forEach(function(c){ if (c.ready) yourDamage += c.atk; });
  var guarded = g.player.board.some(function(c){ return c.kw === 'guard'; });
  var lethal = !guarded && boardDamage >= g.player.life && g.player.life > 0;
  var lines = [
    'Herald board hits for ' + boardDamage,
    guarded ? 'Your Guard soaks it first' : 'No Guard — it can go face',
    'Your ready damage: ' + yourDamage,
    lethal ? 'LETHAL next turn — defend!' :
      (boardDamage >= g.player.life - 3 ? 'Bolt range — heal or trade' : 'You set the pace')
  ];
  return {boardDamage:boardDamage, yourDamage:yourDamage,
          guarded:guarded, lethal:lethal, lines:lines};
}
