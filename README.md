# Code

A peer-to-peer code-breaking race for two, played in the browser at [mco.dev/code](https://mco.dev/code/).

Each player hides a secret row of colored pegs, then both race to crack the other's code. Every guess is scored with exact pegs (right color, right place) and close pegs (right color, wrong place). Fewest tries wins.

It is a static app with no build step: open `index.html` from any web server. The two players connect directly to each other using [PeerJS](https://peerjs.com/) (vendored in `vendor/`).

- `rules.js`: scoring, levels, the code commitment and who has won
- `pegs.js`: draws pegs, scoring pegs and rows
- `net.js`, `ice.js`: the link between the two browsers
- `bot.js`: the computer opponent (Easy, Medium or Hard), which stands in for the link: it hides a code, scores your guesses and guesses yours
- `app.js`: the lobby, rounds, rematches and score, chat, video and settings
- `languages/`: all the text, in English, French, Spanish and German. `i18n.js` puts it on the page.
- `build/check-i18n.mjs`: finds missing or mismatched translations. Run it after changing any text.

## Fair play

A code never leaves its owner's browser while a round is on. Each browser scores the
other player's guesses against its own code. Before guessing starts, each sends a
SHA-256 commitment of its code and a random salt; at the end each reveals its code
and salt, and the other browser checks them against the commitment and every score it
was given. A mismatch is shown on the result card.

Each player's round (including their code) is kept in `sessionStorage`, so a guest can
reload mid-round and carry on.

This repo is mounted in [mco-gh/mco.dev](https://github.com/mco-gh/mco.dev) as a git submodule at `static/code`. After pushing a change here, update the submodule pointer there to publish it:

```bash
cd mco.dev
git submodule update --remote static/code
git commit -am "Update code"
git push
```

## Install on a phone

The app is an installable web app: `manifest.webmanifest` describes it, and `sw.js`
is a network-first service worker, so it is always current when online and still
opens offline. Nothing needs bumping on release. The icons in `icons/` are rendered
from the SVG sources by `bash build/icons/render.sh` (needs Google Chrome).

## Connecting through firewalls

Two browsers usually connect directly, with help from a public STUN server. When they
can't (mobile data, strict routers, browsers that block local connections), a TURN
relay run by [Metered](https://www.metered.ca/) carries the traffic. `ice.js` fetches
its credentials from `/api/turn`, a Netlify Function in the mco.dev repo;
if that isn't available it falls back to STUN only. If no route forms within 20
seconds, the app says so instead of waiting forever.

## License

Code by Marc Cohen is licensed under the [Apache License 2.0](LICENSE). If you
redistribute it or build on it, keep the [NOTICE](NOTICE) file with your copy, as the
license requires. I'd also appreciate a credit in your README and on any website or app
you make from it, such as: *Based on [Code](https://github.com/mco-gh/code) by Marc Cohen.*
Third-party code and data keep their own licenses, as noted above and in `vendor/`.
