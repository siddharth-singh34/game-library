# Game Library

A personal game library with a Pokémon tracker that turns save files into Pokédex records, team snapshots, and Hall of Fame collections.

[Open Game Library](https://game-library.siddharth-singh341710.workers.dev/)

![Game Library home showing Pokémon, Steam, PlayStation, and Epic Games](docs/screenshots/library.png)

## Inside the Pokémon journal

- Import a supported in-game save to inspect your current party, PC boxes, and recorded catches. The details available depend on the game and save format.
- Compare teams across imported checkpoints and revisit the Hall of Fame team when the save contains a League record.
- Browse regional Pokédex entries, plan catches, and follow game-specific story and legendary guides.
- Rate your games, pick favorite Pokémon, and compare play times across your library.

![Nintendo 3DS collection showing game covers and progress for a fresh account](docs/screenshots/pokemon-library.png)

## Try it locally

1. Download or clone this repository.
2. Open **index.html** in a recent desktop Chrome browser.
3. Sign in with the owner account, then select the **Pokémon** tile.
4. To start tracking a playthrough, choose **Profile → Import save** in the Pokémon journal.

Sign-in is restricted to the owner. Encrypted journal records are stored in the browser you use. Use the journal’s backup export before clearing browser data or moving to another device. The screenshots show a fresh demo account.

## Planned platforms

Pokémon is the first game-tracking section in Game Library. Future updates are planned to give **Steam**, **Epic Games**, and **PlayStation** their own collections, so you can track the games you play on each platform from the same library. For now, their tiles are previews. Each tile will open its collection once that platform is supported.

## Project layout

| Path | Contents |
| --- | --- |
| `index.html` | Main library and platform selection |
| `profile-login.js` | Owner sign-in, and encrypted journal storage |
| `Pokemon Website/` | Pokémon journal, save import, guides, and game artwork |
| `docs/screenshots/` | Screenshots from the running app |

Built with HTML, CSS, JavaScript, and the browser’s Web Crypto API. This is an unofficial fan project. Pokémon artwork and platform logos belong to their respective owners.
