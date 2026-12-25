# Stillwater

Standalone export of the fishing game. The playable site is in docs. No build step or ChatGPT runtime is needed.

## GitHub Pages

Upload the extracted contents, including docs, to the main branch of a new repository. In Settings → Pages select Deploy from a branch → main → /docs → Save. Open the published URL with its trailing slash. For a local preview run `python -m http.server 8000 --directory docs` and go to http://localhost:8000/.

Solo play works without a server. Browser progress belongs to the old site origin. Keep that site available until players have migrated saves. This export contains no player data, existing sessions or credentials.

## Multiplayer and shared TV

Use a separate Cloudflare account with Workers and D1. With Node 24 installed, run from the repository root.

    npx wrangler@4 login
    npx wrangler@4 d1 create stillwater

Copy wrangler.example.toml to wrangler.toml. Set database_id to the returned ID. Set PAGES_ORIGIN to the exact Pages origin, e.g. https://yourname.github.io without the project path or trailing slash. Keep DB as the binding.

    npx wrangler@4 d1 migrations apply stillwater --remote
    npx wrangler@4 deploy

Set lakeAPI in docs/config.js to the deployed HTTPS Worker address followed by /api/lake. Commit that file. Never put credentials in docs. All players should open the same new site and start new rooms. Check host, join, TV sync and reconnect from two devices. YouTube may require each viewer to tap for audio. Monitor D1 and Workers usage as lobby polling generates frequent requests. Configure rate limits before wider promotion. CORS only restricts web browsers.

## Development

Run `npm test` on Node 24. The optional terrain.py generator uses NumPy, SciPy and contourpy and overwrites docs/shore.js and docs/shore.bin. The Three.js license is included in docs/LICENSE.
