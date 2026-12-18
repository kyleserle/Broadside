# Broadside backlog

## Blitz mode (built: free-for-all, 3+ ships)
Short, loud match: about 2 to 3 minutes.

- **Questions:** easy only (difficulty 1; about 1,130 in the bank).
- **Rounds:** no confidence wager step, a 12-second timer, 12 rounds, then sudden death.
- **Fire:** every ship that answered correctly fires on the reveal, slightly staggered:
  - fastest answer fires first, 0.15 to 0.25 s apart with a little jitter;
  - each ship's guns ripple bow to stern over about 0.3 s;
  - the sound is staggered the same way;
  - the gaps tighten as Heat rises.
- **Wrong answer:** the gun bursts on your own deck, for small self-damage. Misfires land after the real volley.
- **Damage by answer speed:** fastest 10, second 7, others 5. Hull stays at 55 points. Speed is the real tiebreaker; no extra health.
- **Free-for-all targeting:** each ship fires at the ship ahead of it in the circle. No choosing.
- **Ships circle 1.2x faster** (not 2x). Add more heel and a bigger bow wave so the speed reads.
- **Exaggerated effects:**
  - muzzle flashes 3x bigger, red-hot cannonball trails, a fireball on every hit;
  - the powder store explodes on sinking, with slow motion on the final hit;
  - heavier screen shake and burning debris;
  - all of it in the dithered style;
  - Low graphics halves the extra particles.
- **If everyone answers correctly (decided):**
  - **Crossfire:** every cannonball meets in the middle and bursts into one huge fireball, in slow motion, with a shockwave ring across the water. With the stagger, the fastest ship's ball arrives first and punches through, so that round still counts.
  - **Heat rises:** each all-correct round raises the heat. Ships circle faster, the timer drops a second, the music speeds up, the fire gaps tighten, and a "HEAT 2", "HEAT 3"... callout appears. A miss resets it.

## Other
- Players can still be recognised by ship type, flag and hull wood between matches. A possible fix: one uniform look in free-for-all.
- Lobby mode buttons (Kraken · Free-for-all · Blitz) only appear once 3 ships are in. Show the row from the start, greyed out with "needs 3 ships", so the host can pick Blitz while friends join.

## Blitz question pack (500 new)
- Write 500 new questions used mainly in Blitz. Blitz rewards speed, so keep them short to read and quick to type:
  - one-line questions;
  - one- or two-word answers;
  - easy-to-medium difficulty.
- Spread them across the existing categories.
- Follow the earlier bank rules:
  - no cricket;
  - go light on expedition, ship and invention questions;
  - no hard specific dates;
  - no duplicates of the current bank or of each other.
- Run every question through the bank validator (answer aliases, spelling tolerance).
- Mark them so Blitz draws from this pack first and the other modes can still use them.

## Lobby: ready up and remove
- **Ready up:** each player gets a "Ready" toggle in the lobby.
  - Show a tick or "ready" tag next to each name in the crew list.
  - The host's Start button stays enabled, but shows "x of y ready".
  - When everyone is ready, a short highlight shows on Start.
- **Host remove:** the host gets a small "Remove" button on each other player's row.
  - A removed player is sent back to the menu with "Removed by the host".
  - They can't rejoin that lobby with the same code.
  - Their seat and colour free up.
  - Bots get the same button (it replaces the bot count for single bots).
- Both go through the host-authoritative state and must fit in the 4 KiB room state.
