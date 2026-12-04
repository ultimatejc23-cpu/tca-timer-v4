# TCA TIMER - Firebase tutorial

**Firebase setup version: 2.14**  (works with app versions **2.14.x**; older apps keep working too)
Firebase project: `login-system-8b43c`   -   Console: https://console.firebase.google.com/project/login-system-8b43c

If an app message says "publish the new rules" or "Firebase setup v2.14", do Step 3 of this file.

## Which version do I need?
| App version | Firebase setup version | What it needs |
|---|---|---|
| 1.9.0 - 1.9.2 | 1.9 | Email/Password sign-in, rules for members and admin |
| 2.0.0 | 2.0 | + rules for challenges |
| 2.1.0 - 2.6.x | 2.1 | + rules for leaderboards (`board`), **3 indexes**, admin account step |
| 2.7.0 | 2.7 | + rules for friends, online status and messages |
| 2.8.0 - 2.13.x | 2.8 | + rules for admin roles, leaderboard reset, announcements and the admin log (same indexes) |
| **2.14.0 and newer** | **2.14 (this file)** | + the member's own SHOW LEADERBOARD switch in SETTINGS (rules only: nothing else to create) |

Already did setup 2.1 or 2.8? You only need **Step 3 (paste the new rules and Publish)**. No new index, no other step. Older than 2.1? Do **Step 3**, **Step 4 (indexes)** and **Step 5 (admin account)** again. The other steps stay as they are.

## What you need
- The Google account that owns the Firebase project.
- About 10 minutes. Everything is free on the Firebase free plan (Spark) for a club.
- The Firebase menu names can look a little different on your screen. Look for the same words.

## Step 1 - Turn on Email/Password sign-in
Link: https://console.firebase.google.com/project/login-system-8b43c/authentication/providers
1. Tap **Email/Password**.
2. Switch on the first toggle (**Enable**). Leave **Email link** off.
3. Tap **Save**.
Members never see an email. The app builds one from the username and the 6-number code. If this is off, register and login say `operation-not-allowed`.

## Step 2 - Make sure the Firestore database exists
Link: https://console.firebase.google.com/project/login-system-8b43c/firestore/data
If you see **Create database**: tap it, choose **Production mode**, pick a location close to your members, then **Enable**. (If it asks for an edition, choose Standard.) Skip this step if you already see your data.

## Step 3 - Paste the rules (replaces the old ones)
Link: https://console.firebase.google.com/project/login-system-8b43c/firestore/rules
Delete everything in the box, paste this, tap **Publish**:

```
rules_version = '2';
// TCA TIMER Firestore rules - Firebase setup version 2.14 (for app 2.14.x). Adds the member's own SHOW LEADERBOARD switch (lbOff) on top of the 2.8 rules. Replace ALL older rules with this.
service cloud.firestore {
  match /databases/{database}/documents {
    function signedIn() { return request.auth != null; }
    function isAdmin() { return signedIn() && request.auth.token.email == 'owner@tca-admin.app'; }
    function isMember(fid) { return signedIn() && request.auth.uid in get(/databases/$(database)/documents/friendships/$(fid)).data.users; }
    function reqTo(a, b) {
      return exists(/databases/$(database)/documents/friendReqs/$(a + '_' + b))
        && get(/databases/$(database)/documents/friendReqs/$(a + '_' + b)).data.to == request.auth.uid;
    }
    // v2.14: a board entry may only be written while the member is not hidden by staff (noBoard) and has not turned the leaderboard off (lbOff)
    function boardOpen(u) {
      let p = get(/databases/$(database)/documents/profiles/$(u)).data;
      return p.get('noBoard', false) == false && p.get('lbOff', false) == false;
    }
    match /profiles/{uid} {
      allow read: if signedIn();
      allow create: if signedIn() && request.auth.uid == uid && request.resource.data.banUntil == 0 && request.resource.data.deleted == false;
      allow update: if (signedIn() && request.auth.uid == uid && request.resource.data.diff(resource.data).affectedKeys().hasOnly(['lastLogin','seen','pts','rank','logo','thumb','lb','n','ach','sn','wkh','tl','sh','bd','info','lbOff'])) || isAdmin();
      allow delete: if isAdmin();
    }
    match /challenges/{id} {
      allow read: if signedIn();
      allow write: if isAdmin();
      match /entries/{uid} {
        allow read: if signedIn();
        allow create, update: if signedIn() && request.auth.uid == uid
          && request.time.toMillis() >= get(/databases/$(database)/documents/challenges/$(id)).data.start
          && request.time.toMillis() < get(/databases/$(database)/documents/challenges/$(id)).data.end;
        allow delete: if isAdmin();
      }
    }
    match /board/{bid} {
      allow read: if signedIn();
      allow create, update: if (signedIn() && request.resource.data.uid == request.auth.uid
        && bid == request.resource.data.s + '_' + request.resource.data.p + '_' + request.auth.uid
        && boardOpen(request.auth.uid)) || isAdmin();
      // v2.14: a member can remove their own entries (SHOW LEADERBOARD = OFF)
      allow delete: if (signedIn() && resource.data.uid == request.auth.uid) || isAdmin();
    }
    // friend invitations: document id = fromUid_toUid
    match /friendReqs/{rid} {
      allow get: if signedIn() && request.auth.uid in rid.split('_');
      allow list: if signedIn() && (resource.data.to == request.auth.uid || resource.data.from == request.auth.uid);
      allow create: if signedIn() && request.resource.data.from == request.auth.uid
        && request.resource.data.to is string && request.resource.data.to != request.auth.uid
        && rid == request.auth.uid + '_' + request.resource.data.to
        && request.resource.data.keys().hasOnly(['from','to','fn','tn','ts']);
      allow delete: if (signedIn() && (resource.data.from == request.auth.uid || resource.data.to == request.auth.uid)) || isAdmin();
    }
    // accepted friends: document id = the two uids, sorted, joined with _
    match /friendships/{fid} {
      allow get: if signedIn() && request.auth.uid in fid.split('_');
      allow list: if signedIn() && request.auth.uid in resource.data.users;
      allow create: if signedIn()
        && request.resource.data.users.size() == 2
        && request.auth.uid in request.resource.data.users
        && request.resource.data.users[0] != request.resource.data.users[1]
        && fid == request.resource.data.users[0] + '_' + request.resource.data.users[1]
        && (reqTo(request.resource.data.users[0], request.resource.data.users[1]) || reqTo(request.resource.data.users[1], request.resource.data.users[0]))
        && request.resource.data.keys().hasOnly(['users','names','ts']);
      allow update: if signedIn() && request.auth.uid in resource.data.users
        && request.resource.data.diff(resource.data).affectedKeys().hasOnly(['last'])
        && request.resource.data.last.f == request.auth.uid;
      allow delete: if (signedIn() && request.auth.uid in resource.data.users) || isAdmin();
      match /msgs/{mid} {
        allow read: if isMember(fid);
        allow create: if isMember(fid) && request.resource.data.from == request.auth.uid
          && request.resource.data.text is string && request.resource.data.text.size() > 0 && request.resource.data.text.size() <= 500
          && request.resource.data.ts == request.time
          && request.resource.data.keys().hasOnly(['from','text','ts']);
        allow delete: if (signedIn() && resource.data.from == request.auth.uid) || isAdmin();
      }
    }
    match /admins/{n} { allow read, write: if isAdmin(); }
    // v2.8: settings (leaderboard reset times, announcement) - members read, admin writes
    match /config/{id} {
      allow read: if signedIn();
      allow write: if isAdmin();
    }
    // v2.8: admin activity log
    match /adminLog/{id} { allow read, write: if isAdmin(); }
    match /{document=**} { allow read, write: if false; }   // old users/logins collections are locked
  }
}
```
The same text is in the file `firestore.rules` in the zip. What the rules do: members can only edit their own profile and times, cannot un-kick themselves, cannot make themselves admin; only the admin account can kick, delete, make admins and publish challenges; old collections are locked.

## Step 4 - Create the 3 leaderboard indexes (new in 2.1)
Link: https://console.firebase.google.com/project/login-system-8b43c/firestore/indexes
Tap **Composite**, then **Add index**, three times. Every time: **Collection ID** = `board`, **Query scope** = `Collection`.
| # | Fields (all Ascending) | Used for |
|---|---|---|
| 1 | `s`, `p`, `cur` | AO5 (latest) board |
| 2 | `s`, `p`, `pb` | PB (single) board |
| 3 | `s`, `p`, `w`, `wt` | Weekly board |
Tap **Create** and wait until each one says **Enabled** (1-5 minutes). Until then the leaderboard says "Could not load".

## Step 5 - Create the admin account (new in 2.1, strongly recommended)
Link: https://console.firebase.google.com/project/login-system-8b43c/authentication/users
1. Tap **Add user**.
2. Email: `owner@tca-admin.app`
3. Password: `Adm-` + your admin code + `-v1`. Example: if your admin code is `blue-Cube-Sun-2026-x`, the password is `Adm-blue-Cube-Sun-2026-x-v1`.
4. Tap **Add user**.
Why: the admin panel signs in to this one account. If you skip this, the first person to type the correct admin code creates it. Making it yourself first stops a stranger from creating it before you.

## Step 6 - Remove the old accounts (once)
Link: https://console.firebase.google.com/project/login-system-8b43c/firestore/data
Delete the collections `users` and `logins` (tap the three dots next to the name, **Delete collection**). Anything not in the new structure is locked by the rules anyway.

## Step 7 - Your admin code (sysdata.js)
1. Open `survival-vault.html`, make a new admin file with a password of **12+ characters** (use 4 random words).
2. Replace `sysdata.js` in **4 places**: `app/src/main/assets/` and `web/` in both the LOCKED and UNLOCKED zips. Rebuild the app.
3. **If you change the admin code later:** also go to Authentication > Users, delete `owner@tca-admin.app`, then do Step 5 again with the new code.

## Step 8 - Only if you restricted the API key
If you limited the Firebase API key in Google Cloud (APIs & Services > Credentials), allow these websites: `https://appassets.androidplatform.net/*` (the Android app) and your web host address (the `web/` folder). If you never restricted it, do nothing.

## Step 9 - Test it (5 minutes)
1. Open the app: the blue-gold login shows if you have internet and no account.
2. Tap **Register**, choose a username and a 6-number code. You go straight into the timer.
3. Do 5 solves in a row. Wait about 20 seconds, then COMMUNITY > LEADERBOARD: you should be listed.
4. Sign out (COMMUNITY > HOME > SIGN OUT), tap **Admin**, type a username and the admin code. The member cards show.
Offline test: turn on airplane mode and open the app. No login shows and the timer works. Turn the internet back on: the login appears by itself (if you have no account).

## Everyday admin
- **Kick:** open Admin, pick the time (1 hour - 30 days) on the member card, tap KICK. They cannot log in until it ends. UNKICK lifts it.
- **Delete:** DELETE, then tap again. The account is blocked for good and removed from the boards.
- **Make admin:** MAKE ADMIN on the card (the first username that enters the admin code becomes the first admin). REMOVE ADMIN takes it away.
- **Challenges:** Admin > CHALLENGES: title, description, weekly or daily, puzzle, scrambles (yours or generated), start delay, length, prize, emoji, colour > PUBLISH. END NOW or DELETE later.
- **Member forgot their code:** there is no reset. Authentication > Users > delete `theirname@tca-timer.app`, then they register again with that username.

## Seasons and weeks
Season 1 started 1 Dec 2026, each season is 5 months. Season boards reset each season. Weeks start every **Saturday 00:00 UTC**.

## If something goes wrong
| What you see | Fix |
|---|---|
| `Error: operation-not-allowed` | Step 1 (turn on Email/Password) |
| `permission-denied` or things do not save | Step 3 (publish the rules) |
| Leaderboard says "Could not load" | Step 4 (indexes not Enabled yet) |
| FRIENDS says "not switched on yet", friend requests or chat fail with `permission-denied` | Step 3 (publish the 2.8 rules) |
| "Admin sign-in is set to an older code" | Authentication > Users > delete `owner@tca-admin.app`, open Admin again (or Step 5) |
| "Wrong admin code" | The code does not match `sysdata.js` in this build (Step 7) |
| "No internet" | Normal when offline. It works again when the internet returns. |
| `email-already-in-use` / "username is taken" | Pick another username |

## Good to know
- Times are sent by the player's app, so a determined cheater could fake one. Use KICK or DELETE.
- Free plan limits are very high for a club. A leaderboard opens reads at most 50 entries.
- Firebase setup versions: 1.9 (login + admin), 2.0 (challenges), **2.1 (leaderboards, seasons, admin account)**.

## Step 10 - Run the connection check (new in app 2.3)
The app can test the whole chain for you (the list now has "Friends and messages", which fails until Step 3 of setup 2.8 is done), so you do not have to guess.
- **Any member:** Community > HOME > **RUN CHECK**, or on the login screen tap **CHECK CONNECTION**.
- **Admin:** Admin panel > **FIREBASE CHECK** (also tests that the admin account can write).
It shows ✅ or ❌ for each step with what to do: phone online, internet reaches Google, Firebase loads, signed in, database reachable, profile saves, the 3 leaderboard indexes, challenges readable, admin write.
If you turned the app into an APK and something fails there but works in the browser, run the check on the phone: it tells you which link is broken (internet, Firebase files, rules or indexes).

## How versions work (so the tutorial never goes out of date)
- The **Firebase setup version** (now 2.8) only changes when the rules, indexes or setup steps change. App versions 2.1.x to 2.6.x use setup 2.1, app 2.7.x uses setup 2.7, app 2.8.x uses setup 2.8.
- When that happens, a new file `README-FIREBASE-vX.Y.md` is made, and the same number is put in `firestore.rules` (first comment line), the admin panel and the check screen. Rule: new rules = new tutorial version.
- Check the number: tutorial title, first line of `firestore.rules`, and the admin panel / check screen must all match.


## Friends - how it works (new in 2.7)
- Collections: `friendReqs` (invitations, id = fromUid_toUid), `friendships` (id = the two uids sorted, with `names` and the last message), `friendships/{id}/msgs` (the chat). Profiles get one more field, `seen`, updated every 2 minutes while the app is open.
- A member is shown ONLINE when `seen` is less than about 3 minutes old.
- Only the two friends can read their chat. The admin can delete friendships and messages.
- Cost: about 30 small writes per hour per member who has the app open (plus the messages they send). Firebase free plan = 20,000 writes a day, so watch Usage in the console if the community grows big.
- Test: make two accounts, send a request from one, accept on the other, send a message, close one app and wait 3 minutes to see it go offline.


## Admin panel - roles, leaderboard reset, announcements (new in 2.8)
- **Roles** are saved in the `admins` collection (field `role`: owner, admin, mod, viewer). The first admin ever created, or the oldest existing one, becomes the OWNER automatically. The owner gives roles in ADMIN > ROLES, or by tapping a member in MEMBERS.
- Everyone still enters with the same admin code plus their username. The roles decide what the panel lets that username do. It is a panel limit, not a separate password per person, so only give the admin code to people you trust.
- **Resetting the leaderboard** deletes the `board` documents and writes the reset time into `config/main`. Phones with app 2.8 read it on their next sync and clear their own season times, so the board does not fill up again. Phones still on an older app can push old times back until they update.
- **Hide from leaderboard** puts `noBoard: true` on a member's profile. The rules then block that member from writing leaderboard times.
- `config/main` also holds the announcement. `adminLog` holds the admin activity log (last 60 lines are shown in the LOG tab).
- Resetting by hand in the console still works: Firestore > `board` > three dots > Delete collection.
