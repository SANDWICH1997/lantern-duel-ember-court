'use strict';
/* audio.js — tiny WebAudio chimes, no audio files. Each game event
   gets its own pitch so plays, attacks and errors sound distinct. */

var AudioFX = (function(){
  var ctx = null;
  function tone(freq, dur, type){
    try {
      ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
      var o = ctx.createOscillator(), gn = ctx.createGain();
      o.frequency.value = freq; o.type = type || 'sine';
      gn.gain.setValueAtTime(0.12, ctx.currentTime);
      gn.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
      o.connect(gn); gn.connect(ctx.destination);
      o.start(); o.stop(ctx.currentTime + dur);
    } catch (e) { /* audio is decoration; never break the game */ }
  }
  return {
    play:   function(muted){ if (!muted) tone(520, 0.12); },
    spell:  function(muted){ if (!muted){ tone(880, 0.1); tone(1320, 0.14, 'triangle'); } },
    attack: function(muted){ if (!muted) tone(300, 0.12, 'square'); },
    select: function(muted){ if (!muted) tone(660, 0.08); },
    error:  function(muted){ if (!muted) tone(160, 0.15, 'sawtooth'); },
    start:  function(muted){ if (!muted){ tone(740, 0.15); tone(1108, 0.2, 'triangle'); } },
    win:    function(muted){ if (!muted){ tone(659, 0.18); tone(880, 0.18); tone(1318, 0.3, 'triangle'); } }
  };
})();
