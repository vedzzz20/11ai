# A Little Universe — Kitten AI Quest (clean rebuild)

This ZIP is a clean replacement for the earlier broken front-end. It keeps the same visual idea, chapter content, chapter chooser, recall-card + quiz flow, memory capsules, Firebase room path and admin PIN.

## Files in this ZIP

- `index.html` — page shell and persistent doubt/admin panel roots.
- `styles.css` — responsive cosmic-latte styling (portrait, tablet, desktop and landscape).
- `content.js` — 13 Class XI AI + Employability units, 84 recall cards, 78 unit questions and 12 final-boss questions.
- `app.js` — rewritten gameplay, event delegation, timer, local persistence, doubt search and admin dashboard.
- `sync.js` — offline-first Firebase REST sync bridge, queue reconciliation and reset marker handling.
- `sw.js` — offline app cache. The separate config is optional during install and cached when available.
- `manifest.webmanifest`, `icon.svg`, `preview.svg` — install icon and metadata.
- `.nojekyll` — GitHub Pages compatibility.

## Important: keep your existing Firebase config

The file `sync-config.js` is intentionally **not included** in this ZIP. Keep the exact `sync-config.js` you already configured. It must sit in the same folder as `index.html` and contain the same object structure:

```js
window.KITTEN_SYNC_CONFIG = {
  apiKey: 'YOUR_EXISTING_FIREBASE_WEB_API_KEY',
  databaseURL: 'https://YOUR-EXISTING-PROJECT-default-rtdb.firebaseio.com',
  roomId: 'YOUR_EXISTING_ROOM_ID'
};
```

Do not replace your real values with these example placeholders. The rebuild uses the same Firebase Realtime Database path as the previous version: `/quests/<roomId>`.

## Deploy the replacement

1. Download and extract the ZIP.
2. Open the GitHub repository used by your Vercel deployment.
3. Replace the repository's old game files with every file from this ZIP.
4. **Do not delete or overwrite your existing `sync-config.js`.** Keep it beside `index.html` in the repository root.
5. Confirm that `index.html`, `app.js`, `content.js`, `sync.js`, `styles.css` and `sw.js` are all in the same root folder.
6. Commit the changes and let Vercel finish deploying.
7. Open the deployed link once while online on both devices. Fully close/reopen the tab after the deployment so the new service worker takes over.

No build command is required for this static site. Vercel output directory: `.`.

## Firebase requirements

The previously configured Firebase project should still have:

- Anonymous Authentication enabled.
- Realtime Database enabled.
- Rules that allow authenticated anonymous sessions to read/write under `/quests/<roomId>`.

The earlier rules from the setup guide work with this bridge:

```json
{
  "rules": {
    "quests": {
      "$room": {
        ".read": "auth != null",
        ".write": "auth != null"
      }
    }
  }
}
```

The numeric PIN `3245` is a client-side convenience lock. It is not strong server-side authentication: someone with access to the deployed site's source and Firebase configuration may bypass it. Do not store sensitive information here.

## What changed in the rebuild

- All app actions use one document-level event handler. Re-rendering a screen no longer requires rebinding every button.
- The timer updates only the clock text; it does not replace the page every second.
- The doubt engine is a persistent panel outside the game screen, so it remains available during all missions and its controls are not destroyed when gameplay renders.
- The doubt engine searches recall notes, unit overviews, keywords and answer explanations locally. It does not need the internet.
- Game state is saved to local storage. Firebase sync runs in the background and never blocks gameplay.
- Offline changes are queued on the player device and are retried when the connection returns.
- The admin dashboard reads only the shared cloud snapshot, not the admin device's local play state.
- Reset requires the PIN a second time and a confirmation checkbox. It writes a cloud reset marker. When an offline player device reconnects, old queued progress is discarded and local progress is cleared rather than resurrected.
- The service worker caches the static app separately from `sync-config.js`; a missing config cannot break service-worker installation. When config is present online, the service worker caches it for offline reloads.

## Testing checklist

1. On the player's device, open the deployed link while online and wait until the first page fully loads.
2. Start one short chapter, open the doubt engine while in the chapter, search `KNN` or `mean median mode`, close it and continue playing.
3. Answer 2–3 quiz questions. Wait a few seconds for sync.
4. On the admin device, open the same link, tap **Admin**, enter `3245`, then tap **Refresh progress**. Check chapter status, answers, XP, time and recent activity.
5. On the player device, turn on airplane mode and continue a few more questions. The game should continue and save locally.
6. Reconnect the player device and wait for the sync status to complete. Refresh the admin dashboard.
7. To test reset, open Admin, tap **Reset shared progress**, re-enter `3245`, tick the confirmation box and confirm. The dashboard should become empty. If the player device is offline during reset, reconnect it; its old queued progress should be discarded.

## Notes

- Offline play requires one successful online load first so the service worker can cache the app files.
- If the config was not cached before going offline, open the page once online and refresh it before testing offline mode.
- The doubt helper is a local textbook-note search, not a generative AI assistant.
- Local browser data can be removed by clearing site data. Avoid doing that while an offline sync queue is pending.
