# Breathe Strong tester intake

GitHub Pages serves the static homepage. The same-origin POST /api/testers goes to a separate Cloudflare Worker. D1 holds a private intake queue. The Worker emails the owner when a new application arrives. It does not email applicants or enrol anyone in a store. Only an authorised operator with D1 access can review the queue and issue invitations. No health data is requested. The public endpoint has no read operation.

## Two layouts, one page

index.html carries both homepage layouts. Screens wider than 780px keep the existing desktop page (style.css and app.js). Screens up to 780px get the phone design (home.css and home.js), which is held in a template at the end of the page and swapped in by a short script. Both use the same form and tester.js. Crossing 780px reloads the page into the other layout unless the form is part filled. Change desktop wording in the main body and phone wording in the template.

## Local checks

Run from the repository root with Node 24.

```sh
node --check home.js
node --test _tester/test.mjs
```

The test uses an in-memory SQLite database and a stub rate limiter. The optional browser checks use Python Playwright with Chromium installed.

```sh
python _tester/browser_check.py
```

The browser suite serves local files and intercepts submissions. It cannot register real testers. Opening the static site alone without a Worker should offer an email draft after an unsuccessful request.

## Cloudflare setup

Use a Cloudflare account authorised for breathestrong.com.au. Confirm both hostnames are proxied, check for route conflicts and choose a unique rate-limit namespace. Do not move the website off GitHub Pages or replace the CNAME. Check the privacy notice, access, data location and deletion process with the owner before accepting applications.

From _tester, use an authenticated Wrangler 4 installation supporting rate limit bindings. Check for existing resources before creating anything. Use a dedicated database, never the app database.

```sh
cp wrangler.example.json wrangler.json
npx wrangler@4 whoami
npx wrangler@4 d1 list
# Only if this database does not exist
npx wrangler@4 d1 create breathe-strong-testers
```

Put the returned database ID into the ignored wrangler.json. Check that the routes target only the two specific API paths and that the DB and LIMITER bindings are present. Keep credentials outside the repository. Rehearse locally first.

```sh
npx wrangler@4 d1 execute breathe-strong-testers --local --file schema.sql
npx wrangler@4 deploy --dry-run
```

For an authorised release, inspect any existing table before applying schema.sql. CREATE IF NOT EXISTS does not migrate a pre-existing table. Deploy the intake route before merging the homepage.

```sh
npx wrangler@4 d1 execute breathe-strong-testers --remote --file schema.sql
npx wrangler@4 deploy
```

Verify both hostnames with an authorised synthetic application, using a matching Origin and JSON Content-Type. Expect HTTP 200 and accepted true. Test the real homepage after release. Confirm the synthetic row exists once after a retry, then remove only the test row by its verified ID. Check GET returns 405 and invalid consent returns 400. Do not log applicant details or put them in tickets or screenshots.

## Current Cloudflare state (1 January 2027)

Set up through the Cloudflare API rather than Wrangler, with the same settings as wrangler.example.json.

- D1 database `breathe-strong-testers`, Oceania region, table `applications` from schema.sql.
- Worker `breathe-strong-testers` running worker.mjs, with the DB, LIMITER, ALERT and ALERT_TO bindings. Its workers.dev address and preview addresses are off.
- Routes `breathestrong.com.au/api/testers` and `www.breathestrong.com.au/api/testers`. No other route exists on the zone.
- Verified with synthetic applications on both hostnames and through the form in a browser. The synthetic rows were then removed, so the table started empty.

- New-application alert: each new application sends one email to the address that hello@breathestrong.com.au forwards to. That address is held only in Cloudflare (the ALERT send-email binding and the ALERT_TO text binding), never in this repository. Replying to an alert writes to the applicant. A repeat application sends nothing, and a failed alert never fails an application.

To change the Worker later, upload worker.mjs again with the same four bindings, or use Wrangler with a filled-in wrangler.json.

## Managing applications

Cloudflare dashboard > Storage & Databases > D1 SQL Database > breathe-strong-testers > Console. Only people with access to the Cloudflare account can open it.

Review applications, newest first:

```sql
SELECT id, consent_at, status, first_name, email, platform, phone_model,
       watch, watch_model, watch_interest, invited_at, notes
FROM applications ORDER BY id DESC;
```

Times are UTC. `status` starts as `new`. Suggested values: `new`, `invited`, `declined`, `removed`.

People still waiting for an invitation, by phone:

```sql
SELECT id, first_name, email, phone_model, watch, watch_model, watch_interest
FROM applications WHERE status = 'new' AND platform = 'iPhone' ORDER BY id;
```

Watch testers:

```sql
SELECT id, first_name, email, platform, watch, watch_model
FROM applications WHERE watch_interest IN ('Yes', 'Maybe') ORDER BY watch, id;
```

Mark someone as invited, or add a note (replace 12 with the id):

```sql
UPDATE applications SET status = 'invited', invited_at = CURRENT_TIMESTAMP WHERE id = 12;
UPDATE applications SET notes = 'Asked for Garmin build' WHERE id = 12;
```

Correct or remove an application after confirming who is asking:

```sql
UPDATE applications SET email = 'new@example.com' WHERE id = 12;
DELETE FROM applications WHERE id = 12;
```

Send iPhone invitations via TestFlight and Android invitations via Google Play. A database row is a request, not an invitation. A watch selection expresses interest only. Repeated requests for the same email and phone platform retain the original details. Limit access and agree a retention schedule with the owner. The route limit is approximate, per Cloudflare location, and shared by the form. Monitor 429s before broad campaigns.

## Rollback

Revert the homepage change first to restore email-only intake. Restore the previous Worker version or remove only the newly created routes if necessary. Preserve the database and existing applications. Review any cached HTML and keep contact email available during rollback.
