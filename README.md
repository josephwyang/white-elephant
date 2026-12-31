# White Elephant

A party game for white elephant gift swaps. The laptop is the host and gets cast to the TV, and guests join by scanning a QR code with their phones.

- **Host / TV:** `index.html`
- **Phones:** `join.html?r=ROOM` (the QR code links here)

Everything is static, so it runs on GitHub Pages. Phones talk to the laptop directly over WebRTC (via [PeerJS](https://peerjs.com)'s free public broker). There's no server, database or account.

## How a game runs

1. Open the site on the laptop and cast the tab to the TV. Everyone scans the QR code and enters a name.
2. Press **everyone's in**. The cards shuffle, then each player is revealed one at a time as their turn comes up.
3. On their turn, a player taps **open a new gift** or **steal a gift** on their phone (the host can also click it).
   - **Open:** the host types what the gift is and who brought it.
   - **Steal:** the player picks someone. The stealer taps the wheel on their phone to spin for a mini-game, and the winner keeps the gift. Landing on **Player's choice** lets the stealer pick any of the six games.
     - Both players tap **ready** on their phones, and the game starts once both have.
     - The winner's name shows for 3 seconds, then the game moves on by itself.
     - Stealer wins: the gift moves to them (animated in the sidebar) and loses one swap. The person who lost it takes the next turn and can't steal it straight back.
     - Defender wins: the stealer opens a new gift.
4. A gift that has been stolen twice gets **locked** (red card, lock icon).
5. When the last player has a gift, the game is over.

### Host controls
Undo, QR and Home sit in the top-right corner and appear when you hover there.
- **Click a player card** in the sidebar to edit their name, gift, giver, or swaps left, or to remove them.
- **Undo** steps back one action, such as a mis-tap or wrong gift.
- **Host overrides** (bottom bar during a mini-game): award the win to either player, restart the round, or pick a different game.
- **QR** shows the join code again for late arrivals.
- **Home** has a **New game** button that opens a new game at its own address (`?room=CODE`). Bookmark or keep that address. Going back to Home doesn't end the game.
- Each game is saved in the laptop's browser for 12 hours after its last change. Refreshing its page picks up where you left off, and phones reconnect on their own.

## Mini-games
| | Game | How it works |
|---|---|---|
| 🧠 | Trivia | Multiple choice or free text. First correct answer wins, one guess each. |
| 🔤 | Unscramble | Race to type the unscrambled word. |
| 🧩 | Rebus | Race to type the phrase the picture hints at. |
| 🃏 | Memory Match | 10 pairs of similar round-face emoji. Both boards show live on the TV. |
| 📋 | Family Feud | Everyone answers within 30 s. Each audience match is a point. The result shows automatically a few seconds after the last reveal. A tie plays another round, and after 3 ties it's Rock Paper Scissors. Click an answer on the host screen to fix a match before then. |
| ⚡ | Reaction | Ready, set, red, then green after 1–15 s. Timed on each phone (TV lag doesn't matter). Tapping early loses. |

Family Feud is skipped on the wheel (and greyed out for Player's choice) when nobody else is connected to be the audience.

## Arcade mode
Open **`/arcade.html`** to play any mini-game on its own. Phones scan the QR code. Click names on the TV to choose who plays (or the dice to pick two at random), then press a game's button (everyone playing taps **ready** to start it), or **spin** to spin the wheel from a phone.

- **Two selected:** the first one you click steals a dummy gift from the second, and the two swap roles each run.
- **Three or more selected:** every game except **family feud** is available, and everyone plays at once. In reaction the fastest tap wins, and tapping early knocks you out while the rest play on. In unscramble and rebus the first correct answer wins, and a rebus is skipped once everyone votes to skip. Trivia is first to 3 points: the first correct answer to each question takes the point, with 20 seconds per question. In memory match everyone gets to finish, then the TV ranks them by time (press **show results now** to stop waiting).
- **Nobody selected:** the first two phones play, or everyone connected for the games a group can play.

 The result stays on the TV until you press **play again** (same players, another round) or **done** (back to the game buttons).

## Adding your own questions
Edit **`js/content.js`**. It holds the trivia questions, unscramble words, rebus puzzles (put images in `assets/rebus/`) and feud prompts.

## Running locally
```sh
python3 -m http.server 8000
# open http://localhost:8000 — phones need the deployed (https) URL or your LAN IP
```

## Notes
- Phones work best on the same Wi-Fi as the laptop. Most cellular connections work too, but some strict networks block peer-to-peer connections.
- Keep the host tab in the foreground while you play.
