# <img src="images/logo.svg" alt="" width="32" height="32" align="top"> My Shows

A free, private TV show tracker: keep a list of shows you're watching, mark episodes watched, and always see what's next. Your list stays on your device, and can sync to all your devices through your own GitHub Gist.

It is part of the "My" family of free utilities from [Michael Lines](https://michaellines.fyi/tools).

Hosted at **https://myshows.fyi** (the app itself is at https://myshows.fyi/myshows/)

## Why this exists

Built after the TV Time app shut down. The goal was a minimal replacement that does one thing well: given a show and where you left off, tell you what episode to watch next — with no ads, no account, no social feed, and no clutter.

## My Shows 3: one version for everyone

My Shows 3 brings together the original My Shows (v1, at myshows.fyi/myshows/) and My Shows V2 (v2.myshows.fyi, [CyberAdvisor/MyShows-v2](https://github.com/CyberAdvisor/MyShows-v2)). It lives at the original address.

- **Coming from v1:** nothing to do. The first time you open My Shows 3 on a device, it brings across the list that device had, including shows with no "Watching on" platform and shows saved by very early versions. The original copy is left on the device unchanged.
- **Coming from V2:** open My Shows 3, go to **Settings › Sync**, and paste your GitHub token once on each device. Your list loads from the same gist. V2 and My Shows 3 read and write the same gist format, so devices can switch over one at a time.

## What it does

<p align="center">
  <img src="screenshots/list.png" width="240" valign="top" alt="Your shows with posters, split into Watching, Waiting and Done, with Mark watched on each">
  &nbsp;
  <img src="screenshots/show.png" width="240" valign="top" alt="A show's page: the next episode with its picture, air date, runtime, episodes and seasons left, synopsis and Mark watched">
</p>
<p align="center"><em>Your shows, split into what's on now and what you're binging &nbsp;·&nbsp; A show's next episode</em></p>
<p align="center">
  <img src="screenshots/add.png" width="240" valign="top" alt="Add Show: search TVmaze, pick the show, say where you watch it and where you're up to">
  &nbsp;
  <img src="screenshots/settings.png" width="240" valign="top" alt="Settings: optional sync, backup and restore, the guide, what's new, and r/myshows for questions and ideas">
</p>
<p align="center"><em>Add a show in a few taps &nbsp;·&nbsp; Settings, with sync optional</em></p>
<p align="center">
  <img src="screenshots/done.png" width="240" valign="top" alt="A Done show's page: network, when it aired, seasons, episodes, total runtime and last watched, your notes, and about the show">
</p>
<p align="center"><em>A finished show, with its details and your notes</em></p>

The screenshots are taken with `npm run screenshots -- <base URL>` (Playwright, live TVmaze data).

- **Add a show** by searching (data comes from [TVmaze](https://www.tvmaze.com), a free public TV database — no TVmaze account or API key needed)
- **Say where you're up to** when you add a show: **Starting**, **Season/Episode last watched**, or **Caught Up** (the default — every aired episode is marked watched). The app figures out what's next and puts the show in the right group
- **Note where you're watching it** (Hulu, Netflix, whatever) — shown next to the show name and on the episode detail screen
- **Three groups**, each with a count:
  - **Watching** — the next episode has already aired: **Currently running shows** (newest release first) and **Ended shows I'm binging**
  - **Waiting** — you're caught up and the show is still in production (with a countdown when the next air date is known), plus **Suspended** shows you've paused
  - **Done** — the series has ended and you've watched every episode
- **Search your list** across all three groups
- **Includes specials** (Christmas specials, series finales tagged as specials, etc.) in their correct place in the timeline, based on air date
- **One tap to mark watched**; **Previous / Next episode** to undo a mistake or skip one
- **Suspend a series without deleting it**, with notes on why, and reactivate it later exactly where you left off
- **About the show**: TVmaze's description of each show you're waiting on, have suspended or have finished
- **Finished shows** show their network, when they aired, how many seasons and episodes they had, the total running time and the last episode you watched, with notes of your own
- **See which show didn't load**: if TVmaze can't supply a show, it's listed by name so you can retry it, or delete it if TVmaze no longer has it
- **Optional sync** through a secret gist in your own GitHub account

The version number is shown at the bottom left of every screen; tap it to see the changelog. The [guide](https://myshows.fyi/guide/) says which version it describes.

## Sync (optional)

Without sync, My Shows keeps your list in your browser on that device only. To keep the same list on your iPhone, iPad and computer:

1. Have a free [GitHub](https://github.com) account.
2. Create a token (steps below).
3. In My Shows, open **Settings › Sync**, paste the token, and tap **Connect**.

If your account has no My Shows list yet, My Shows creates a secret gist holding the list on this device. If it already has one, the two lists are combined: every show is kept, and for a show in both, the gist's copy is used. On your other devices, connect with the same token (or another token from the same account).

**Settings › Sync › Turn off sync on this device** removes your token from that device. The list stays on the device and in your gist.

### Creating your GitHub token

1. On GitHub, open your profile picture menu → **Settings** → **Developer settings** → **Personal access tokens** → **Tokens (classic)**.
2. Choose **Generate new token (classic)**.
3. Give it a name such as `My Shows`, and choose an expiration.
4. Tick only the **gist** scope.
5. Choose **Generate token** and copy it straight away — GitHub shows it only once. Keep it in your password manager or Notes so you can paste it on your iPhone and iPad.

Only **classic** tokens are supported. If your token expires or is revoked, the app keeps working from the copy on your device and shows **Sync error — token rejected**. Create a new token and enter it in **Settings › Sync › Change token**.

### Your gist — read this

- **What it is.** A secret gist named **My Shows V2** (the name V2 gave it), holding one file, `myshows.json`. It is your list. **Don't delete it** — deleting it removes your list from every device the next time they sync. (If it does get deleted, **Settings › Sync › Recreate gist** makes a new one from the list on the device you're holding.)
- **More than one.** If your account has more than one My Shows list, the app asks which one to use when you connect a device.
- **Secret is not private.** Secret gists are unlisted, so they don't appear in search or on your public profile, but anyone who has the gist's URL can view it.
- **What the token can do.** A classic token with the `gist` scope can read and write **all** of your gists, not just the My Shows one. Treat it like a password.
- **When two devices both change the list** before either has synced, the lists are combined: no show is lost, and for a show changed on both, the copy already in the gist wins. A show deleted on one device can come back this way.

## Data storage and privacy

- **Your list is stored in your browser's local storage on your device.** With sync on, it is also kept in your own gist. There is no My Shows server and no shared database.
- **Without sync, iOS can clear it.** iOS does not guarantee a website's local storage persists indefinitely. Turn on sync, or download a backup file now and then.
- **Show details are saved on each device** (episode names and air dates from TVmaze) so your list opens instantly. They are never sent to your gist or put in backups.
- **Your token is stored only on your device** and is sent only to GitHub.
- **Network requests the app makes:**
  - `api.tvmaze.com` — show and episode data (no account, no key)
  - `api.github.com` and `gist.githubusercontent.com` — reading and writing your gist, only with sync on
  - `myshowsfyi.goatcounter.com` — visit counts with [GoatCounter](https://www.goatcounter.com), to see which pages are used and spot outages. For each visit it records the page, the page you came from, your browser, screen size and country; it sets no cookies and never sees your list or your token. Its `count.js` is served from myshows.fyi itself (`js/goatcounter/`, pinned). If you self-host, remove the GoatCounter `<script>` tag from the `<head>` of `myshows/index.html` and `index.html`.
- **The code being public does not expose your data.** The repository holds only the app.

## Backup and restore

In **Settings › Backup & restore**:

- **Download backup file** — saves a `.json` copy of your whole list. On iPhone this opens Safari's file preview; tap **More...** → **Save to Files**.
- **Choose backup file** — replaces your whole list with the one in the file, after a confirmation (on all your devices, if sync is on). Backup files from v1, V2 and My Shows 3 all work.

## How it's built

A single self-contained `myshows/index.html` file — plain HTML, CSS, and JavaScript. No build step, no framework, no dependencies to install. It calls the public TVmaze API and, with sync on, the GitHub Gist API directly from your browser.

| Path | What it is |
| --- | --- |
| `myshows/index.html` | The app |
| `index.html` | The landing page at myshows.fyi |
| `guide/`, `changelog/` | The guide and changelog (the app links to them as `../guide/` and `../changelog/`) |
| `myshows/logic.test.js`, `myshows/app.test.js` | The tests |
| `worker.js`, `wrangler.jsonc`, `.assetsignore`, `csp-hashes.json`, `package.json`, `scripts/` | How myshows.fyi is published on Cloudflare: the Worker adds security headers, `.assetsignore` lists the only files published, and `scripts/check-site.mjs` checks a running copy in Chromium and WebKit. Not needed to host your own copy. |

## Hosting your own copy

This needs to run from a real `https://` web address — iOS Safari blocks network requests from local files. With GitHub Pages:

1. Create a **public** repository on GitHub.
2. Upload the `myshows/` folder (the app), and the `guide/` and `changelog/` folders if you want the app's Guide and Changelog links to work.
3. Go to **Settings → Pages**, set Source to **Deploy from a branch**, branch `main`, folder `/ (root)`, and save.
4. After a minute or so, open `https://yourusername.github.io/your-repo/myshows/` on your phone, then use Safari's **Share → Add to Home Screen**.

A browser keeps each website's saved data separately, so a copy at your own address starts with an empty list on each device: it can't see a list saved at myshows.fyi. Bring your list across with a backup file, or connect sync with your token (the gist is the same either way).

## Testing

```sh
npm install jsdom
node myshows/logic.test.js
node myshows/app.test.js
```

`logic.test.js` unit-tests the pure logic, read straight out of `myshows/index.html`. `app.test.js` loads the real page into jsdom with mocked TVmaze and GitHub APIs and drives it through adding shows, the groups, search, the v1 import, setting up sync and combining lists, every sync failure, shows that can't be loaded from TVmaze, and a damaged copy on the device. It also checks that every gist My Shows 3 writes can still be read by V2.

## Limitations

- No notifications when a new episode airs — you have to open the app to check
- Relies entirely on TVmaze's data — if a show isn't in their database, or their episode/special data has gaps, that carries through to the app

## Questions, ideas and bugs

- Questions, tips and ideas: [r/myshows](https://www.reddit.com/r/myshows/) on Reddit.
- Bugs: [GitHub Issues](https://github.com/CyberAdvisor/MyShows/issues).
