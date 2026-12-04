# TCA TIMER - web build (iPhone, iPad, Mac, Windows, Linux, Chromebook, any browser)

This folder is the same timer as the Android app, running in a browser. No server code of its own. Timer data stays on the device (browser storage). The community (login, leaderboards, challenges, friends) needs internet and the Firebase setup in `README-FIREBASE-v2.14.md`.

## Open it
- **On your computer:** run `python3 serve.py`, open http://localhost:8080 .
- **For phones and tablets (needed for iPhone / iPad):** put this whole folder on any HTTPS web host (GitHub Pages, Netlify, Cloudflare Pages, your own site). Open the link in the phone.

## Install it like an app
- **iPhone / iPad (Safari):** Share button > **Add to Home Screen**. It opens full screen, works offline after the first visit.
- **Android (Chrome):** menu > Install app.
- **Windows / Mac / Linux / Chromebook (Chrome, Edge):** the install icon in the address bar. Safari on Mac: File > Add to Dock.

## What works where
- Timer, all puzzles, scramble pictures (3D cube, Pyraminx, Skewb, Megaminx), AI BATTLE (unlocked build), community, history, stats, Learn, Shop, Profile, backup export/import: everywhere.
- Laptop keyboard: hold SPACE, release to start, any key to stop. Mouse and touch both work.
- Sound: starts after your first tap or key press (iOS rule).
- Background picture: choose a picture from your files or gallery (kept in this browser).
- Needs the Android app: CAMERA mode with video recording, Stackmat (audio cable) and GAN Bluetooth timers, vibration on iPhone (iOS does not allow it in browsers).
- Browser data is private to that browser: use SETTINGS > DATA > EXPORT EVERYTHING to move your solves between devices.
- Updating the web app: raise the `CACHE` name in `sw.js` (now `tca-timer-2.15.0`) so browsers load the new files.
