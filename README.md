# Broadside

A trivia duel at cannon range. Two ships circle each other; every right answer fires a broadside, every wrong one costs you powder. With three to six ships, the captain picks a mode: the fleet fights a kraken and only the top scorer survives it, or every ship fights for itself until one is left afloat. Built as a single-page claude.ai artifact.

## Play

`index.html` is the whole game, built and ready. Practice against bots works anywhere with no setup. (The Daily duel is switched off for now; its button is hidden in `src/part_head.html`.)

The **Graphics** button picks High, Low or auto (Low on phones). High adds wakes, sail cloth, smoke banks, shadows and layered weather. Each arena also stages its own moment every so often, such as crows at Blood Dusk, a lightning strike in the storm or lava from the volcano.

Duels with friends need a live relay between the players' browsers. Nothing is stored: it only carries moves and who is in which lobby.

- **In Claude** (the claude.ai artifact): Claude's built-in `room` capability carries duels. People need the page shared with them as Contributors.
- **On the web** (Vercel or any host): duels go over [Supabase Realtime](https://supabase.com/docs/guides/realtime) broadcast and presence. No database tables, no SQL.

### Turning on duels on Vercel

The game ships with this project's public Supabase URL and publishable key built in (`NET_DEFAULT` in `src/part_logic.js`), so a plain Vercel deploy of this repo already has working duels. To point it at a different Supabase project, either edit `NET_DEFAULT` or set the environment variables below; they take priority.

#### Using your own Supabase project

1. Create a free project at supabase.com. No tables or setup inside it are needed.
2. In Supabase, open Project Settings > API and copy the **Project URL** and the **anon public** key. Some projects call it the **publishable** key.
3. In Vercel, open the project > Settings > Environment Variables and add:
   - `SUPABASE_URL` = the Project URL
   - `SUPABASE_ANON_KEY` = the anon or publishable key

   Installing the Supabase integration from the Vercel Marketplace sets these for you.
4. Redeploy.

If the menu says "Can't reach port", open Supabase > Realtime > Settings and check that public channel access is allowed (this is the default). Broadside uses public broadcast and presence channels.

The free Supabase plan allows 200 players connected at once. A paused free project (after a week with no activity) needs a click in the Supabase dashboard to wake it.

`api/config.js` hands those two values to the page. The anon key is designed to be public. Never use the `service_role` key here.

### How duels work

- **Host a duel** opens a lobby and shows a link (`https://your-site/?duel=abcd`) with a Copy button. Whoever opens it names their ship if needed, then lands in the lobby.
- **Join a duel** lists lobbies that are still waiting for players, and also takes a 4-letter code. Once a duel starts it leaves the list.
- Ship, hull wood, flag and name are saved on the device and carried into every duel. Changes made in the lobby are sent to the captain straight away.
- If a player drops for a short time, their ship is held until they reconnect. A reload rejoins the same ship. If they stay away past the grace period, they forfeit (in a kraken or free-for-all game they drop out and the rest play on).
- Lobbies hold up to `MAXS` ships (6, in `src/part_pre.js`). The captain can add or remove bots. Two ships play the classic duel; with three or more the captain chooses Kraken or Free-for-all.

### Kraken mode

- Every right answer is that many cannon hits on the kraken and that many points. A wrong answer costs nothing but a quick lash from an arm.
- The kraken has 60 health per ship, which takes near-perfect play from the whole fleet. If the fleet kills it, everyone survives and the top scorer wins.
- Otherwise, after the last round it destroys every ship but the top scorer, last place first, each in one of nine different ways. A tie at the top goes to sudden-death questions between the tied captains.
- Its body shows 40 stages of damage: wounds that open and spread, severed arms, burst eyes, a cracked beak.
- Practice takes one to five bots; with two or more you pick Kraken or Free-for-all.

### Free-for-all mode

- Before each question, every captain aims in secret at one rival (the aim row above the powder numbers). Targets stay with the host until the reveal.
- Volleys land in answer order. A ship sunk by a faster rival never fires, and shots at a ship that has already gone down are wasted.
- It's a race: of the captains who answer right, the fastest never misses, the slowest has a 15% chance to miss with each ball, and everyone in between falls on the scale.
- Twice a match a captain can brace instead of aiming: answer right and the balls wagered for each have a 70% chance to glance off. Every braced ball that never comes repairs one point of hull, never past the starting hull.
- Hull is 30 with three ships, down to 22 with six.
- The reveal is about 15 seconds: five on one volley (your own, or the one that sank you), then the whole round again from overhead, with every ship's name in its seat colour, a hull bar under it, and each ball trailing its shooter's colour.
- Sunk captains watch the rest of the game. Last ship afloat wins; if several are afloat after ten rounds, the strongest hull wins. If the strongest hulls are level, the tied captains get sudden-death questions: the fastest right answer wins, and if all are wrong another question follows.
- The winner then finishes off every ship still afloat in a closing cutscene, a different one for each number of ships left (ram, pass and rake, the circle, the powder train, the gauntlet).

## Build

```
python3 build.py
```

This joins the parts in `src/` into `index.html`:

| File | What it holds |
| --- | --- |
| `src/part_head.html` | Page markup, styles and menus |
| `src/part_pre.js` | Constants and small helpers |
| `src/part_engine.js` | WebGL renderer, ship meshes, sound and music |
| `src/part_arena.js` | Sea, sky and the nine arenas, including the Maelstrom and the Phosphor Sea |
| `src/part_ffa.js` | Free-for-all: secret targets, resolving volleys in answer order, the overhead replay, seat colours and results |
| `src/part_kraken.js` | The kraken: model, arms, damage stages, attacks and the nine kill scenes |
| `src/part_logic.js` | Game rules, multiplayer, questions, menus, Daily, Captain's log |
| `api/config.js` | Vercel function: hands the page its Supabase URL and public key |
| `src/part_dither.js` | The grainy 90s dither pass |
| `src/w3.js` | Small WebGL and maths library |
| `src/warship.js`, `src/ships.js` | The brig, Galleon, Xebec and Black Corsair, flags and hull woods |
| `src/net_sb.js` | Web multiplayer: the room interface over Supabase Realtime |
| `src/vendor_realtime.js` | Bundled `@supabase/realtime-js` client (MIT) |
| `src/judge.js` | Typed-answer marking: forgiving of typos, strict about different answers |
| `src/bank.txt` | The question bank |
| `src/flags_list.txt` | The Flags category: one country per line (`code\|Continent\|Answer;Alias\|Difficulty`) |
| `src/flags_data.js` | 64x48 pixel flag pictures, drawn from flag-icons (MIT) |

## Questions

`src/bank.txt` holds one question per line:

```
Category|Subject|Question|Answer;Alias;Alias|Difficulty
```

Difficulty is 1 (easy), 2 (medium) or 3 (hard). The first answer is the one shown; the others are also accepted. A leading `!` on the answers turns off single-keyword credit.

Check new questions before adding them:

```
node tools/qcheck.cjs new_questions.txt
```

It reports wrong field counts, repeats, answers the marker would reject, and wrong answers it would wrongly accept.
