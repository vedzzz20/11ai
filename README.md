# A Little Universe — Kitten AI Quest

The original revision game is kept intact. This version adds a PIN-gated admin dashboard and optional cloud progress sync, while keeping gameplay offline-first.

## Important: one-time cloud setup

Cross-device tracking needs a shared database. The game uses Firebase Realtime Database with Firebase Anonymous Authentication. The Firebase project is free to start; usage is subject to Firebase's current free-tier limits.

1. Create a Firebase project at https://console.firebase.google.com/.
2. In **Authentication → Sign-in method**, enable **Anonymous**.
3. In **Realtime Database**, create a database. Choose a nearby region and start in locked mode.
4. Open **Project settings → General → Your apps**. Register a Web app if needed and copy its `apiKey`.
5. Copy the Realtime Database URL shown on the Realtime Database page (it looks like `https://YOUR-PROJECT-default-rtdb.firebaseio.com`; some regions use a different domain).
6. Open `sync-config.js` and replace the two placeholders with your Firebase Web API key and exact database URL. Keep the `roomId` exactly as it is; it is the private shared room identifier for this game.
7. In **Realtime Database → Rules**, replace the rules with the following and publish:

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

8. Upload the complete folder to the same static host (Vercel or GitHub Pages) and redeploy. Both you and Soha must open that same deployed link once while online. The service worker then caches the game for offline use.

The game creates anonymous Firebase sessions automatically; neither player needs to create an account. The API key is a public web-app identifier, not a password. The long room ID makes the shared path difficult to guess, but these simple database rules are intended for a small private game, not sensitive data.

## Admin panel

- Tap **Admin** in the top bar and enter **3245**.
- Tap **Refresh progress** to retrieve the latest cloud snapshot.
- The dashboard shows completed/skipped/in-progress chapters, XP, quiz accuracy, time spent, answers and streak.
- The PIN is a casual interface lock implemented in the browser, not strong authentication. Do not use this design for sensitive or confidential records.

## Offline and sync behaviour

- All lessons, questions, the doubt helper and gameplay run locally. The service worker caches the app after the first successful online visit.
- Game state is saved to the device immediately, whether online or offline.
- When offline, cloud updates stay queued on that device. When the connection returns, the latest snapshot uploads automatically.
- Your admin dashboard reads the latest successful cloud snapshot when you open it or press **Refresh progress**. It cannot show changes that have not reached the server yet.
- Keep the same browser storage on Soha's device; clearing site data or using private browsing can remove her local unsynced progress.

## Run and deploy

1. Upload the contents of this folder to a GitHub repository.
2. Import the repository in Vercel.
3. Choose **Other** / static site, leave the build command empty, and set the output directory to `.`.
4. Deploy. No build command or third-party runtime library is needed.

GitHub Pages also works; publish the repository root. Use HTTPS hosting for service-worker offline caching and cloud sync.

## What's included

- All 8 subject-specific AI units from the Class XI AI Student Handbook.
- All 5 Employability Skills units used in the CBSE Class XI course.
- Revision cards, mixed practice, instant answer explanations, XP, streaks, a final boss round and a 90-minute target timer.
- Optional chapter selection and skip controls.
- A pocket doubt helper that searches the included revision notes offline. It is a keyword-based note finder, not a live generative AI chatbot.
- Responsive layout for phones, tablets and laptops.

## Files

- `index.html` — app shell and metadata
- `styles.css` — responsive cosmic-latte visual design
- `content.js` — handbook-based chapter summaries, flashcards and question bank
- `app.js` — game state, navigation, scoring, timer, doubt helper and admin panel
- `sync-config.js` — Firebase project settings (fill in the two placeholders)
- `sync.js` — offline queue and cross-device sync
- `sw.js` — offline asset cache
- `manifest.webmanifest`, `icon.svg`, `preview.svg` — install and share metadata

This is a revision aid, not an official CBSE publication or a guarantee of a school's exact test scope.
