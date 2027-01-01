# Breathe Strong tester intake

GitHub Pages serves the static homepage. The same-origin POST /api/testers goes to a separate Cloudflare Worker. D1 holds a private intake queue. The Worker neither sends emails nor enrols anyone in a store. Only an authorised operator with D1 access can review the queue and issue invitations. No health data is requested. The public endpoint has no read operation.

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

## Managing applications

In the private Cloudflare D1 console, review applications with this query.

```sql
SELECT id, consent_at, first_name, email, platform, phone_model,
       watch, watch_model, watch_interest
FROM applications ORDER BY id DESC;
```

Send iPhone invitations via TestFlight and Android invitations via Google Play. A watch selection expresses interest only. Repeated requests for the same email and phone platform retain the original details. Handle corrections and removal requests privately after confirming identity. Limit access and agree a retention schedule with the owner. The route limit is approximate, per Cloudflare location, and shared by the form. Monitor 429s before broad campaigns.

## Rollback

Revert the homepage change first to restore email-only intake. Restore the previous Worker version or remove only the newly created routes if necessary. Preserve the database and existing applications. Review any cached HTML and keep contact email available during rollback.
