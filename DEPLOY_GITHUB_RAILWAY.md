# STTV Beta — GitHub + Railway deployment

GitHub Pages is not enough for STTV because STTV is a Node.js backend with accounts, moderation, uploads and live GSI endpoints.
Use GitHub as the repository and Railway as the public Node.js host.

## 1. GitHub
Create a new private repository, for example `sttv-beta`.
Upload the CONTENTS of this folder to the repository root and commit them.
Do not upload a ZIP inside the repository.

## 2. Railway
1. Create a Railway project.
2. Choose **Deploy from GitHub repo** and select `sttv-beta`.
3. Railway will use the included Dockerfile.
4. Add a Volume and mount it at `/data`.
5. Add these variables:
   - `STTV_DATA_DIR=/data`
   - `STTV_OWNER_USERNAME=...`
   - `STTV_OWNER_EMAIL=...`
   - `STTV_OWNER_PASSWORD=...` (8+ chars, use a long password)
6. Generate a Railway public domain.
7. Add `PUBLIC_ORIGIN=https://YOUR-RAILWAY-DOMAIN` and redeploy.

At the first start STTV copies the bundled database into `/data/db.json` and creates the ADMIN account from the owner environment variables. The generated hidden Control Center path is printed in Railway logs. It is also visible to the logged-in ADMIN through the app.

## 3. Persistence
The `/data` volume stores:
- `db.json`
- uploaded team/player/event images in `/data/uploads`

Without a volume, registrations and changes can disappear after a redeploy.

## 4. GSI / live matches
When the site is public, the observer PC's GSI config must send to the PUBLIC site URL, not localhost.
Example:
`https://YOUR-DOMAIN/api/gsi/MATCH_ID`

The match's GSI token still has to match the token configured in STTV.

## 5. Steam / FACEIT
Steam OpenID needs the public site URL to be reachable from the internet.
For FACEIT, create OAuth credentials and set:
- `FACEIT_CLIENT_ID`
- `FACEIT_CLIENT_SECRET`
- callback: `https://YOUR-DOMAIN/auth/faceit/callback`

## Beta warning
This deploy is suitable for a closed/public beta, but user sessions are still held in memory. A restart logs users out. For a production release, migrate users/sessions/submissions to PostgreSQL or another persistent database/session store.
