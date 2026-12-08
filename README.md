# Broadside

A trivia duel at cannon range. Two ships circle each other; every right answer fires a broadside, every wrong one costs you powder. Built as a single-page claude.ai artifact.

## Play

`index.html` is the whole game, built and ready. It runs anywhere for the Daily duel and practice against bots. Duels with friends use the claude.ai artifact `room` capability, so they work only when the page is opened in Claude by people it is shared with (with Contributor access).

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
| `src/part_arena.js` | Sea, sky, arenas and the Maelstrom |
| `src/part_logic.js` | Game rules, multiplayer, questions, menus, Daily, Captain's log |
| `src/part_dither.js` | Dither pass |
| `src/w3.js` | Small WebGL and maths library |
| `src/warship.js`, `src/ships.js` | The brig, Galleon, Xebec and Black Corsair, flags and hull woods |
| `src/judge.js` | Typed-answer marking: forgiving of typos, strict about different answers |
| `src/bank.txt` | The question bank |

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
