# Word Quest

An independent, offline-capable five-letter word puzzle, built with HTML, CSS and JavaScript. Guess the word in six attempts with color-coded hints. Play unlimited rounds, with your statistics saved on your device.

## Play

[Open Word Quest](https://ponsairajsiva.github.io/word-quest/)

On iPhone, open the link in Safari, tap Share → Add to Home Screen, and open the new icon while online. Wait for OFFLINE READY before playing without a connection. On other browsers, play directly or use the browser's installation option when available.

## Run locally

From this directory, run `python -m http.server 8080` and open `http://localhost:8080/`. The game has no server-side dependencies, login, API keys, analytics, or external network requests. The service worker needs HTTPS or localhost. Clearing browser website data can remove saved statistics and cached game files.

## Project files

- `index.html`: interface and styling
- `engine.js`: word scoring and game rules
- `game.js`: interaction, persistence, and statistics
- `words.js`: answer and accepted-guess dictionaries
- `manifest.webmanifest`, `sw.js`, `install.js`: installable offline PWA
- `dictionary-license.txt`: dictionary attribution and license

This is an independent word puzzle, not an official Wordle product.
