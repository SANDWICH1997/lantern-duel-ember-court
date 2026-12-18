'use strict';
/* cards.js — the Ember Court card pool, keyword badges, rarity tiers
   and deck building. Pure data plus small helpers; no game state. */

var W = 1280, H = 720;

/* kind: creature | spell. Keywords:
   guard  — must be attacked before anything else
   swift  — may attack the turn it is played
   drain  — heals its hero for the damage it deals
   surge  — deals 1 to a random enemy when played */
var POOL = [
  {id:'spark',   name:'Spark Sprite',    cost:1, atk:2, hp:1, kind:'creature', kw:'swift',  hue:'#e8833a', icon:'flame',  text:['Swift.','A laugh, then','a burn.']},
  {id:'moth',    name:'Candle Moth',     cost:1, atk:1, hp:2, kind:'creature', kw:'drain',  hue:'#d9b45b', icon:'moon',   text:['Drain.','It sips the','light, gently.']},
  {id:'squire',  name:'Lantern Squire',  cost:2, atk:2, hp:3, kind:'creature', kw:'',       hue:'#c9a86a', icon:'lantern',text:['Carries the','flame onward.']},
  {id:'fox',     name:'Ember Fox',       cost:2, atk:3, hp:2, kind:'creature', kw:'swift',  hue:'#d96c33', icon:'flame',  text:['Swift.','Nine tails,','all lit.']},
  {id:'warden',  name:'Gate Warden',     cost:3, atk:2, hp:5, kind:'creature', kw:'guard',  hue:'#7d8aa8', icon:'shield', text:['Guard.','None pass','unlit.']},
  {id:'witch',   name:'Wick Witch',      cost:3, atk:3, hp:3, kind:'creature', kw:'surge',  hue:'#9a6bc0', icon:'star',   text:['Surge: deal 1','to a random','enemy.']},
  {id:'knight',  name:'Ash Knight',      cost:4, atk:4, hp:4, kind:'creature', kw:'',       hue:'#8a8f9e', icon:'sword',  text:['Sworn to the','last ember.']},
  {id:'serpent', name:'River Serpent',   cost:4, atk:3, hp:6, kind:'creature', kw:'drain',  hue:'#3f9e8f', icon:'wave',   text:['Drain.','The river','remembers.']},
  {id:'golem',   name:'Kiln Golem',      cost:5, atk:5, hp:6, kind:'creature', kw:'guard',  hue:'#b06a45', icon:'shield', text:['Guard.','Baked hard.','Still warm.']},
  {id:'dancer',  name:'Flame Dancer',    cost:5, atk:6, hp:4, kind:'creature', kw:'swift',  hue:'#e05a4e', icon:'flame',  text:['Swift.','Every step','a small fire.']},
  {id:'oracle',  name:'Star Oracle',     cost:6, atk:5, hp:7, kind:'creature', kw:'surge',  hue:'#5b7fd9', icon:'eye',    text:['Surge: deal 1','to a random','enemy.']},
  {id:'dragon',  name:'Cinder Dragon',   cost:8, atk:9, hp:9, kind:'creature', kw:'',       hue:'#c9403d', icon:'flame',  text:['The court','holds breath.']},
  {id:'bolt',    name:'Ember Bolt',      cost:2, kind:'spell', target:'any',  hue:'#e8833a', icon:'bolt',   text:['Deal 3 damage','to any','target.']},
  {id:'blessing',name:'Lantern Blessing',cost:3, kind:'spell', target:'none', hue:'#d9b45b', icon:'lantern',text:['Restore 5 life.','Draw 1 card.']},
  {id:'starfall',name:'Starfall',        cost:4, kind:'spell', target:'none', hue:'#5b7fd9', icon:'star',   text:['Deal 2 damage','to all enemy','creatures.']},
  {id:'wind',    name:'Second Wind',     cost:2, kind:'spell', target:'none', hue:'#3f9e8f', icon:'wave',   text:['Draw 2 cards.','Flame rises.']}
];
var BY_ID = {};
POOL.forEach(function(c){ BY_ID[c.id] = c; });

/* Keyword badges: every keyword gets its own colour AND shape, so a
   card reads at thumbnail size without relying on text alone. */
var KEYWORDS = {
  guard: {label:'GUARD', color:'#3f6fd8', shape:'shield',  blurb:'must be attacked first'},
  swift: {label:'SWIFT', color:'#e8833a', shape:'bolt',    blurb:'attacks at once'},
  drain: {label:'DRAIN', color:'#2e9e6b', shape:'moon',    blurb:'heals hero as it hits'},
  surge: {label:'SURGE', color:'#9a5fd0', shape:'star',    blurb:'zaps a random enemy'}
};

/* Rarity tiers by cost drive the card frame: bronze, silver, violet,
   gold. The frame colour plus corner gems mark power at a glance. */
function rarityOf(card){
  if (card.cost >= 8) return {name:'legendary', frame:'#ffd76a', gem:'#ffe9b0', gems:3};
  if (card.cost >= 5) return {name:'epic',      frame:'#b07fe8', gem:'#d9b8ff', gems:2};
  if (card.cost >= 3) return {name:'rare',      frame:'#7fb2e8', gem:'#bcd6ff', gems:1};
  return                     {name:'common',    frame:'#c98d5b', gem:'#e8c39a', gems:0};
}

function cloneCard(base){
  var c = {};
  for (var k in base) c[k] = base[k];
  c.curHp = c.hp || 0; c.ready = false; c.justPlayed = false;
  return c;
}
function mkCard(id, curHp){
  var c = cloneCard(BY_ID[id]);
  if (curHp != null) c.curHp = curHp;
  return c;
}

function buildDeck(rng){
  var ids = ['spark','spark','moth','moth','squire','squire','fox','fox',
    'warden','warden','witch','witch','knight','knight','serpent','dancer',
    'golem','oracle','dragon','bolt','bolt','blessing','starfall','wind','wind'];
  var deck = ids.map(function(id, i){
    var c = cloneCard(BY_ID[id]);
    c.uid = id + '-' + i;
    return c;
  });
  for (var i = deck.length - 1; i > 0; i--){
    var j = Math.floor(rng() * (i + 1)), t = deck[i]; deck[i] = deck[j]; deck[j] = t;
  }
  return deck;
}

function mulberry(seed){
  return function(){
    seed |= 0; seed = seed + 0x6D2B79F5 | 0;
    var t = Math.imul(seed ^ seed >>> 15, 1 | seed);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}
