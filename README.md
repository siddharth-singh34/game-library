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

## Run and deploy the sync service

Run `npm ci`, then `npx wrangler d1 migrations apply DB --local`, `python scripts/enroll.py --local`, and `npm run dev`. Open the HTTP address printed by Wrangler. Run `npm test` for the authentication, migration, and synchronization suite.

For production, sign in with `npx wrangler login`, create the database with `npx wrangler d1 create game-library`, and put its returned `database_id` in the existing `DB` entry in `wrangler.jsonc`. Run `npx wrangler d1 migrations apply DB --remote`, then `python scripts/enroll.py` for each approved account and `npm run deploy`.

Use the existing email and password during enrollment. First sign in from the browser and site address holding the old encrypted journal. Other devices can then sign in to retrieve the synchronized records. For a journal on a different origin, use Export backup there and Restore backup on the hosted site. Keep the original until you verify the imported teams and checkpoints. Reconstructed checkpoints embedded in older private site builds may be absent from their backup.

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
