'use strict';
/* scenes.js — deterministic mid-game scenes (?scene=battle|title|
   victory|defeat) used for screenshots. The battle scene freezes a
   real decision point mid-animation: a Swift fox lunging, a damage
   number in the air, a Guard wall to read, keyword badges on show,
   and a hand with one card lifted and glowing. */

function applyScene(g, scene){
  if (scene === 'title'){ g.screen = 'title'; return g; }
  g.screen = 'battle'; g.turn = 6; g.phase = 'player'; g.frame = 30;
  g.enemy.life = 15; g.enemy.maxEnergy = 6; g.enemy.energy = 1;
  g.enemy.deck = g.enemy.deck.slice(0, 14);
  g.enemy.hand = [mkCard('knight'), mkCard('bolt'), mkCard('golem'), mkCard('moth')];
  var warden = mkCard('warden', 3); warden.uid = 'scene-warden';
  var witch = mkCard('witch', 3); witch.uid = 'scene-witch';
  var knight = mkCard('knight', 4); knight.uid = 'scene-knight';
  g.enemy.board = [warden, witch, knight];
  g.player.life = 18; g.player.maxEnergy = 6; g.player.energy = 4;
  g.player.deck = g.player.deck.slice(0, 13);
  var fox = mkCard('fox', 2); fox.ready = true; fox.uid = 'scene-fox';
  var squire = mkCard('squire', 3); squire.uid = 'scene-squire';
  var serp = mkCard('serpent', 5); serp.ready = true; serp.uid = 'scene-serpent';
  g.player.board = [fox, squire, serp];
  g.player.hand = [mkCard('bolt'), mkCard('dancer'), mkCard('blessing'), mkCard('spark'), mkCard('oracle')];
  g.selected = 1;
  g.log = 'Ember Fox lunges — the Guard must fall first.';
  g.logLines = [
    'Ember Fox lunges — the Guard must fall first.',
    'Ash Herald summons Ash Knight.',
    'River Serpent drains 3, you heal 3.',
    'Wick Witch surges into Lantern Squire.',
    'You summon River Serpent.'
  ];
  g.stats = {played:9, dealt:9, taken:6};
  /* frozen animation frame: fox mid-lunge, sparks on the warden,
     damage number rising, Flame Dancer sliding up from the hand */
  g.anims = [
    {kind:'lunge', uid:'scene-fox', fromPlayer:true, t:13, dur:28},
    {kind:'burst', x:512, y:176, color:'#ffd76a', t:10, dur:36},
    {kind:'play', card:mkCard('dancer'), fromPlayer:true, t:24, dur:30}
  ];
  g.floats = [{x:512, y:150, text:'-3', color:'#ff8a7a', t:12}];
  if (scene === 'victory'){
    g.enemy.life = 0; g.enemy.board = [mkCard('warden', 2)];
    g.screen = 'victory'; g.winner = 'player'; g.turn = 9; g.frame = 70;
    g.stats = {played:14, dealt:24, taken:11}; g.player.life = 9;
    g.log = 'Cinder Dragon strikes Ash Herald for 9.';
    g.anims = []; g.floats = [];
  }
  if (scene === 'defeat'){
    g.player.life = 0; g.player.board = [mkCard('squire', 1)];
    g.screen = 'defeat'; g.winner = 'enemy'; g.turn = 8; g.frame = 70;
    g.stats = {played:11, dealt:13, taken:24}; g.enemy.life = 11;
    g.log = 'Ash Knight strikes You for 4.';
    g.anims = []; g.floats = [];
  }
  return g;
}
