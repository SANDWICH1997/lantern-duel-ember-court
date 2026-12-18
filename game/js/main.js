'use strict';
/* main.js — browser bootstrap: mouse and keyboard input, the render
   loop and animation clock. Rules live in engine.js, drawing in
   render.js, the opponent in ai.js, card data in cards.js.
   Mouse: click a hand card to play it, click a READY creature then a
   target to attack, click END TURN. Keys: 1-8 play hand card,
   Space end turn, Esc cancel, M mute, Enter start / restart. */

if (typeof document !== 'undefined'){
  var cv = document.getElementById('cv'), ctx = cv.getContext('2d');
  var game = newGame();
  var params = new URLSearchParams(location.search);
  if (params.get('scene')) applyScene(game, params.get('scene'));

  function inRect(x, y, r){ return x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h; }
  function restart(){
    var m = game.muted;
    game = newGame(); game.muted = m;
    startBattle(game);
  }
  function tryPlayHand(i){
    var c = game.player.hand[i]; if (!c) return;
    if (c.cost > game.player.energy){
      setLog(game, 'Not enough ember for ' + c.name + '.');
      AudioFX.error(game.muted); return;
    }
    if (c.kind === 'spell' && c.target === 'any'){
      game.pendingSpell = i; game.attacker = -1;
      AudioFX.select(game.muted); return;
    }
    if (playCard(game, game.player, i, null)){
      if (c.kind === 'spell') AudioFX.spell(game.muted); else AudioFX.play(game.muted);
      if (game.screen === 'victory') AudioFX.win(game.muted);
    } else {
      setLog(game, 'Your court is full (5 creatures).');
      AudioFX.error(game.muted);
    }
  }
  function resolveAttack(target){
    if (attack(game, game.player, game.attacker, target)){
      game.attacker = -1;
      AudioFX.attack(game.muted);
      if (game.screen === 'victory') AudioFX.win(game.muted);
      return true;
    }
    setLog(game, 'A Guard creature must be attacked first.');
    AudioFX.error(game.muted);
    return false;
  }

  cv.addEventListener('click', function(ev){
    var rect = cv.getBoundingClientRect();
    var x = (ev.clientX - rect.left) * W / rect.width;
    var y = (ev.clientY - rect.top) * H / rect.height;
    if (game.screen === 'title'){
      if (inRect(x, y, PLAY_BTN)){ startBattle(game); AudioFX.start(game.muted); }
      return;
    }
    if (game.screen === 'victory' || game.screen === 'defeat'){
      if (x >= 490 && x <= 790 && y >= 504 && y <= 544) restart();
      return;
    }
    if (game.phase !== 'player') return;
    if (inRect(x, y, END_BTN)){
      endPlayerTurn(game);
      AudioFX.select(game.muted);
      if (game.screen === 'defeat') AudioFX.error(game.muted);
      return;
    }
    var er = boardRects(game.enemy, ENEMY_BOARD_Y);
    var pr = boardRects(game.player, PLAYER_BOARD_Y);
    var hr = handRects(game);
    var i, s;
    if (game.pendingSpell >= 0){
      for (i = 0; i < er.length; i++)
        if (inRect(x, y, er[i])){
          s = game.pendingSpell; game.pendingSpell = -1;
          playCard(game, game.player, s, {idx:i});
          burstAt(game, er[i].x + 56, er[i].y + 70, '#e8833a');
          AudioFX.spell(game.muted); return;
        }
      for (i = 0; i < pr.length; i++)
        if (inRect(x, y, pr[i])){
          s = game.pendingSpell; game.pendingSpell = -1;
          var card = game.player.hand[s];
          game.player.energy -= card.cost; game.player.hand.splice(s, 1);
          setLog(game, 'Ember Bolt hits your ' + game.player.board[i].name + ' for 3.');
          damageCreature(game, game.player, i, 3); checkEnd(game);
          AudioFX.spell(game.muted); return;
        }
      if (x >= 26 && x <= 262 && y >= 22 && y <= 138){
        s = game.pendingSpell; game.pendingSpell = -1;
        playCard(game, game.player, s, {hero:true});
        AudioFX.spell(game.muted); return;
      }
      game.pendingSpell = -1; return;
    }
    if (game.attacker >= 0){
      for (i = 0; i < er.length; i++)
        if (inRect(x, y, er[i])){ resolveAttack({idx:i}); return; }
      if (x >= 26 && x <= 262 && y >= 22 && y <= 138){ resolveAttack({hero:true}); return; }
      game.attacker = -1; return;
    }
    for (i = 0; i < hr.length; i++)
      if (inRect(x, y, hr[i])){ tryPlayHand(i); return; }
    for (i = 0; i < pr.length; i++)
      if (inRect(x, y, pr[i])){
        if (game.player.board[i].ready){ game.attacker = i; AudioFX.select(game.muted); }
        else setLog(game, game.player.board[i].name + ' cannot attack yet.');
        return;
      }
  });

  document.addEventListener('keydown', function(ev){
    if (ev.key === 'm' || ev.key === 'M'){ game.muted = !game.muted; return; }
    if (game.screen === 'title' && ev.key === 'Enter'){ startBattle(game); AudioFX.start(game.muted); return; }
    if ((game.screen === 'victory' || game.screen === 'defeat') && ev.key === 'Enter'){ restart(); return; }
    if (game.screen !== 'battle') return;
    if (ev.key === ' '){ ev.preventDefault(); endPlayerTurn(game); }
    else if (ev.key === 'Escape'){ game.attacker = -1; game.pendingSpell = -1; game.selected = -1; }
    else if (/^[1-8]$/.test(ev.key)) tryPlayHand(parseInt(ev.key, 10) - 1);
  });

  (function loop(){
    game.frame++;
    game.floats = game.floats.filter(function(f){ f.t++; return f.t < 60; });
    game.anims = game.anims.filter(function(a){ a.t++; return a.t < a.dur; });
    if (game.shake > 0) game.shake *= 0.85;
    draw(game, ctx);
    requestAnimationFrame(loop);
  })();
}
