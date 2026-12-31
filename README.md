# Gully Cricket Scorer v20 — Professional Cloud Edition
**Project:** gully-cricket-scorer-c4903  
**Subscription target:** ₹0; Firebase Spark only; no billing account, Cloud Functions, Cloud Storage, SMS OTP, or paid APIs.

This is an upgrade of the supplied v18 HTML, not a new scoring engine. The Firebase web config is already embedded in index.html. It is public client configuration, not an admin secret. Access is enforced through Firebase Auth and Firestore rules.

## v20 upgrade — saved players, team selection and live admin takeover

**Deploy the following files together:** `index.html`, `sw.js`, `manifest.json`. Publish the included `firestore.rules` to the existing Firebase project **before** trying admin takeover. No new collections, billing, indexes or accounts are required. Existing v19 match IDs, users, players, teams, history and local storage keys remain compatible. Do not delete your Firestore database. Back up all pending drafts and finish or sync active matches before switching versions.

- **Saved players:** Admin → Club → Players → Save player. On Match Setup, tap any player-name field to choose a saved player (or type a new name). Refresh reloads the Firestore player and team registry. Saved teams can be picked directly beneath Team 1/Team 2 Name; existing player slots on the other team are kept. Team creation includes a saved-player picker. The registry is cached per authenticated user for offline recovery.
- **Bowler:** Choose a member of the fielding team's roster before scoring starts and whenever a new over begins. No automatic “Bowler 1” fallback. The roster swaps for innings 2. Names must be entered or chosen in Match Setup for meaningful names; unused player slots retain the original team-name placeholders.
- **Live monitoring:** Admin Panel lists all synced live matches, including ones not publicly shared, with score, overs, innings, target, current bowler, batters, owner and room ID. This private list is accessible to active admins only. Public viewers still only see matches published with Go Live.
- **Take over scoring:** Ask the current scorer to stop scoring and wait until synced. Admin Panel → Live Matches → Take over scoring → confirm. The administrator becomes the new owner via one Firestore transaction that preserves the private draft and existing public score; the revision advances and old owner updates are rejected. The room code stays the same. Original scorer receives an ownership-change warning on the updated client when connected; offline or old clients can only hold local stale copies and cannot overwrite the cloud match. Unsynced balls never transfer automatically. Retain/export and reconcile them manually. Users with a pending local score must resolve it before taking over.
- **Admin return:** From Club → Matches → Admin panel, or the Admin button on Match Setup. A signed-in admin may still be returned to their own existing unfinished local draft automatically, as before.
- **Wrong UID:** Authorization now clearly distinguishes an administrator UID, already-authorized scorer and disabled scorer. An Authentication user must be created in Firebase Console first.

### Validation checklist
1. Start with synced v19 data; publish rules and deploy the three files. Refresh all scorer devices (service worker v20).
2. Save two new players and a team as admin; on a different scorer session, select that team and verify the saved names appear in player-name suggestions.
3. Begin a two-innings match; choose opening bowlers and subsequent bowlers only from the fielding team; confirm the picker swaps team in innings 2.
4. Scorer starts a match, records runs, waits for Synced, and optionally chooses Go Live. Admin on another device signs in, sees the live score immediately after cloud commits, takes over, and scores another ball. Viewer remains on the same code. Verify old scorer cannot update the match.
5. Repeat with no public score, with an offline old scorer, and with an attempted unauthorized scorer takeover. Confirm the admin-only transfer rules in Firebase test environment. Confirm all regular scorecard/history flows.
6. Run `node test-smoke.cjs` locally. Mock-based tests cover score/undo, completed matches, offline conflicts, saved roster, fielding-team membership, admin transfer and stale scorer rejection. Firebase security rules are reviewed but not emulator-compiled or tested against the live project; browser QA could not start (Chromium runtime binary missing). Complete device checks above before production use.

## 1. Back up v18 before changing anything
1. In v18 on EVERY mobile/browser that scored matches, open Match History and export all history as JSON. Save these files. Where available, also export a current match's scorecard and finish any ongoing match before upgrading.
2. Preserve the old HTML privately as a backup only. It contains an exposed, obfuscated GitHub credential and old client login. **Revoke that GitHub personal access token in GitHub Settings → Developer settings → Personal access tokens.** Do not publish the old HTML or restore its token. Rotate any reused admin password.
3. Do not clear site storage or change the GitHub Pages URL before exporting the history. If a match exists only in old GitHub Gist, export/restore it through your authorized v18 history first if possible. This build does not contact Gist or import from it remotely.

## 2. Publish security rules (before testing v19)
1. Open https://console.firebase.google.com/project/gully-cricket-scorer-c4903/firestore
2. Confirm you created the default Cloud Firestore database (Standard edition) and that the project is on Spark.
3. In **Rules**, replace all existing content with the included `firestore.rules`, then **Publish**. Do NOT leave test-mode/open write rules in place.
4. The application uses simple single-field queries on status; no composite indexes are necessary. The optional `firestore.indexes.json` disables indexing of large JSON payload fields to save storage. You can apply the equivalent single-field exemptions in Firestore Indexes → Single field; do not enable billing or deploy Cloud Functions. If you use the Firebase CLI, ensure you're targeting this project and review the changes. No CLI is required.
5. The rules deliberately allow anyone to read publicScores, which contains published scores and completed public scorecards (team/player names and results). No account emails/passwords or private resume drafts are published. Anyone with the site URL may view historical scores. Only active authorized users can write their matches, and only an administrator can tombstone a match. For a private club deployment, change the public read rule and require viewer sign-in; the supplied public viewer flow otherwise won't work.

## 3. Set up accounts (Free Email/Password)
1. Open https://console.firebase.google.com/project/gully-cricket-scorer-c4903/authentication/users. Confirm Email/Password is enabled. Passwordless and phone/SMS are not required.
2. Add your admin account to Authentication (if already created, keep it). Copy its **User UID**.
3. In Firestore → Data, create collection **users**, document ID = **exact admin Auth UID**, fields:
   - name (string): Lalit Mishra
   - email (string): your registered email
   - role (string): admin
   - active (boolean): true
   If you already created this document, verify it exactly. Console writes bypass client rules, allowing the first administrator to be bootstrapped safely.
4. For each scorer, first add an Email/Password account in Authentication and securely provide the chosen password to that scorer (never put passwords in Firestore). In v19 Admin Panel → Authorize Scorer, enter their name, email and Auth UID. Alternatively create users/{scorerAuthUID} with the same fields and role=scorer. Disable/restore a scorer from Admin Panel; server rules then enforce active status.
5. Authentication → Settings → Authorized domains: if needed, add your GitHub Pages hostname (for example yourname.github.io), not the whole URL/path. Do not share your password or service-account keys.

## 4. Deploy the PWA
1. Download and extract the v19 ZIP.
2. In the existing GitHub Pages repository, upload these **five website files** at the same location as the old index.html (replace index.html):
   - index.html
   - manifest.json
   - sw.js
   - icon-192.png
   - icon-512.png
   (These are five files total; the rules, indexes, README and smoke test are reference/deployment files and do not need to be published.)
3. Commit to your existing Pages deployment branch/folder. GitHub Pages should remain free under the applicable account/repository plan; use the existing URL. No custom domain or Firebase Hosting purchase is needed.
4. Open the existing HTTPS URL. Hard-refresh once. If an older page persists, update/reinstall the PWA after exporting local data; avoid clearing storage until backups are secured.
5. Open Admin, sign in using the Firebase account, verify Cloud status and authorize scorers. First login needs internet.
6. Install on Android from the browser's install menu, or on iOS through Share → Add to Home Screen. The service worker caches the application shell and attempts to cache the free Firebase/QR libraries. Offline reload requires a successful prior online visit/install.

## 5. Migrate existing scorecards
- Log in as Admin on the same browser/origin used by v18. Open **Club → Matches → Export v18 backup** first; then **Import v18 local history**.
- Repeat on each device. The v18 localStorage key is retained, and import creates a deterministic legacy-[old numeric ID] cloud document. Identical legacy IDs are skipped rather than overwritten. If two distinct matches had the same timestamp ID, the second will be skipped; preserve both backups and manually resolve.
- For a different URL/device, use **Import v18 JSON file** and select the exported array of v18 records containing numeric id, date, config, innings data. User-created single-match exports without an old numeric ID are not accepted by this importer.
- Import explicitly publishes completed scorecards to public history. Do not import private names without consent. Keep backups. In-progress v18 drafts are not automatically migrated.
- The import does not access GitHub Gist, so any cloud-only Gist data must have been exported separately. Existing scorer PINs are not migrated; create secure Auth accounts.

## 6. What is included
- Original v18 toss, scoring, extras, wickets, undo, innings transitions, scorecards, name autocomplete, POTM, share/WhatsApp, downloadable JSON and image.
- Email/password authentication and administrator/scorer roles. Old GitHub token, embedded admin password and phone/PIN bypass removed.
- Each match has an independent random eight-character room ID and revision. Every scoring change is saved locally first and queued; transactions compare revision before cloud save. No whole-history overwrite. Rapid deliveries coalesce into latest score snapshot; this is intentionally not a separate immutable document for every delivery. Normal writes: one private doc plus one public doc when Go Live is active or match completes.
- Go Live creates a public real-time scoreboard; viewers join by room code, link or QR. New match = new room code. QR generated using open-source qrcode-generator library; manually share code if library unavailable.
- Cloud history shared among registered scorers; viewer history consists of public completed matches. Search and individual admin deletion (tombstone prevents a stale client from recreating deleted matches). Bulk-delete disabled for safety.
- Offline scoring for previously authenticated user with local draft/outbox. On reconnect, queue retries automatically in current tab. If you close the tab and reopen a new one, use Club → Matches → Other-tab pending → Recover queue (close original tab first). Local match backup export is available. Never clear browser data before sync/backup. No first-time offline sign-in. Shared devices should not cache sensitive scores; sign out and export/save pending records before clearing site data.
- Same-account resume from another mobile: Club → Matches → Resume on this mobile. Take over only after the old mobile has finished syncing. This increments cloud revision, invalidating older writes. Stale writes are blocked, local backups retained; export and manually reconcile. No automatic merging of competing cricket deliveries. Different scorers on different matches can score simultaneously.
- **Club** button includes pending sync recovery, active match listing, player profiles (name-keyed), combined batting/bowling statistics, team rosters (use as Team 1/2), round-robin fixture creation, points table and net run rate (all-out allocation based on configured wickets), Orange/Purple Cap, date-filtered analytics and CSV export. Duplicate names are treated as one player; use unique display names for distinct people. Fixtures are assigned through Score fixture. Avoid scoring the same fixture twice; the table counts one completed record per fixture, not a duplicate. No knockout bracket, automated prize certificates, or identity-resolution workflow.
- Theme toggle, visible sync indicator, search, current/required run rate and projected total, and responsive Club dialog.

## 7. Test with two mobiles (mandatory before production)
1. Mobile A: login with scorer A; create and skip toss (also test regular toss), choose openers and Go Live. Record run, four, wicket, wide, no-ball and undo.
2. Mobile B: open Viewer → enter code; verify updates on every scoring change. Complete innings 1 and innings 2. Confirm completed match appears in Match History on Admin and both scorer accounts.
3. Mobile B: as a different scorer, create its own match simultaneously; both match records should survive.
4. Mobile A: turn airplane mode on while scoring. Score several balls, see pending/local status; reconnect and confirm correct score on B and Synced on A.
5. Same scorer account on Mobile B: while A is synced, resume an unfinished match. Score a ball on B; resume old A and try an edit. Verify stale A reports conflict, B's cloud state stays intact, and A can export its pending backup.
6. Confirm unauthorized account, incorrect password, disabled scorer, unauthenticated writes and non-owner updates are denied. Use Rules Playground for checks. Check that admin can authorize scorers, and that only admin can delete.
7. Verify player/team creation, tournament fixture score, points table, roster selection, analytics CSV, public history, QR, PWA installation/reload, and backup import on a noncritical test match.
8. Verify quota in Firestore Usage and console. Test on a small dataset first, then deploy for real matches.

## 8. Free-tier operating limits / caveats
Keep Spark and do not attach a billing account. When quota is exhausted, operations may fail until it resets; app will retain its unsynced local data if browser storage permits. See https://firebase.google.com/pricing and https://firebase.google.com/docs/firestore/quotas . Reads include public viewers, history lists, security-rule document reads and transaction retries, so viewer traffic and large history may consume free quota. This version listens to completed history once per signed-in session and uses a single public score listener; refreshes of history and club views are on demand. It does not implement a rate-limiting backend or guarantee availability. Firestore document size is limited; cloud recovery stores the most recent eight undo snapshots per innings (or none if very large), while local draft retains full original undo where storage permits. Large datasets can exceed localStorage or Firestore quotas; export backups regularly. Player statistics derive from the loaded history. Public reads are not abuse-proof. No paid services are invoked by the app.

## 9. Validation performed
- Node syntax checks of the HTML JavaScript and service worker.
- JSON parsing of manifest and index settings, source scan for removed Gist token/old password/ntfy/QR API.
- `node test-smoke.cjs` uses a mock DOM and mock Firestore transaction store. Validates skip-toss, run scoring, undo, live payload, innings change, result save, offline pending queue, revision conflict safety and stats aggregation. No npm install required.
- Full browser QA could not run in the execution environment because the Chromium binary was missing; real Firebase authentication, rules compilation/enforcement, service-worker caching, device-to-device sync, graphics and all UI paths have **not** been verified against your live project. Use the checklist above. No changes were made to your console or GitHub repository.

## References
- Firebase web CDN integration: https://firebase.google.com/docs/web/alt-setup
- Firestore transactions: https://firebase.google.com/docs/firestore/manage-data/transactions
- Offline Firestore behavior: https://firebase.google.com/docs/firestore/manage-data/enable-offline
- Rules: https://firebase.google.com/docs/firestore/security/get-started
