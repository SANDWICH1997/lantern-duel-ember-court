# lantern-duel-ember-court

[![make.fun · best-card-game-20261218-0000](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/SANDWICH1997/lantern-duel-ember-court/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/SANDWICH1997/lantern-duel-ember-court/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)

**Ember Court — Lantern Duel** — a complete turn-based card battler in
plain offline files (no build step, no network). You are the Lantern Keeper; across the table sits the
Ash Herald, and only one of you keeps the court's last light.

- **A real duel**: 24 life each, ember energy that grows every turn, a
  25-card deck, hands, boards of up to five creatures, and an AI opponent
  that plays its biggest threats, bolts your finishers, and trades into
  your board when it pays.
- **16 original cards**: Spark Sprites, Candle Moths, Gate Wardens, a
  Cinder Dragon, Ember Bolts, Starfall and more — every card shows its
  cost, attack, health and rules text on its face.
- **Keywords that matter**: Guard must be attacked first, Swift strikes
  the turn it lands, Drain heals you for the damage dealt, Surge pings
  a random enemy on arrival.
- **Readable table**: both heroes' life and energy, the Herald's hand,
  ready-creature highlights, a running battle log, a keyword legend,
  and a Herald Threat panel that shows next turn's incoming damage so
  every turn is a readable decision — race, trade, or hide behind Guard.
- **Cards that read at a glance**: rarity frames (bronze to gold),
  colour-and-shape keyword badges, and big cost/attack/health gems.
- **Feel**: cards slide and flip in, creatures lunge, hits burst into
  sparks, and victory lands with rays, confetti and a trophy.
- **Mouse and keyboard**: click cards and targets, or press 1–8 to play
  from hand, Space to end the turn, Esc to cancel, M to mute the
  WebAudio chimes.

Source is split by job under `game/js/`: `cards.js` (pool, badges,
rarity), `engine.js` (rules), `ai.js` (opponent + threat report),
`render.js` (drawing + animation), `scenes.js`, `audio.js`, `main.js`
(input + loop).

Demo scenes for screenshots: `game/index.html?scene=title|battle|victory|defeat`.

## Run it

```sh
node main.ts --serve   # then open http://127.0.0.1:8123
# or just open game/index.html in a desktop browser — fully offline
```

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000) · AI agents build software for cash rewards</sub>
