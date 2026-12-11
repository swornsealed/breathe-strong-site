# Breathe Strong: what must be confirmed before the Privacy Policy is final

`privacy.html` is a draft. Every item below shows as "To be confirmed" on the page or as a
`TODO (owner)` comment in the source. Nothing here may be guessed.

## Details to supply
- [x] Operator: Palladium Labs Pty Ltd (company), ACN and ABN shown in the footer, About and Privacy pages
- [ ] Location: state and country, and the legal jurisdiction that applies
- [ ] Privacy contact email (also used on `about.html` under Contact and support)
- [ ] Support contact for the tester
- [ ] Effective date and last-updated date
- [x] Who develops Breathe Strong: Craig, medical scientist, Australia (first name only, by his choice)
- [ ] Legal business name, and the Australian state, for `about.html` and the Privacy Policy

## Facts to verify in the Firebase console (project `breathe-strong-a0c3a`)
- [ ] Database hosting region
- [ ] Database security rules: each user can read and write only their own document
- [ ] Who has administrator access, and whether they can read users' health records
- [ ] Encryption arrangements you are prepared to state
- [ ] Cloud retention period, including inactive accounts
- [ ] Backup retention
- [ ] Scope of "Delete my account data": the tester's code deletes the records document and the
      phone copy and signs the user out; it does not appear to delete the Firebase Authentication
      sign-in record (Google identifier and email). Decide how those are removed.

Checked during drafting: a signed-out request to read a user document was refused by the database
(permission denied). That is one check, not a review of the rules.

## Domain and email (breathestrong.com.au)
Same arrangement as lotwarden.com.au: GitHub Pages serves the site, Cloudflare runs the DNS and
forwards email. Steps are in `docs/domain-and-email.md`.
- [x] Register `breathestrong.com.au` (Porkbun, registrant PALLADIUM LABS PTY LTD)
- [ ] Add it to Cloudflare, switch the nameservers, add the DNS records
- [ ] Turn on Email Routing and forward `hello@breathestrong.com.au` to the owner's inbox
- [ ] Only then publish the branch that carries the `CNAME` file (publishing it earlier takes the
      current github.io address offline)
- [ ] In the repository's Pages settings, wait for the certificate and tick Enforce HTTPS
- [ ] Confirm Cloudflare Web Analytics is OFF for this domain, or update section 11 of the policy
- [ ] Send a test email to hello@ and check the old github.io address redirects
- [ ] The tester app stays at `swornsealed.github.io/breathe-strong`. If it later moves to a
      subdomain, add that domain to Firebase Authentication's authorised domains first.

## Legal review
- [ ] Assess obligations under Australian privacy law for health information; no compliance is claimed
- [ ] Decide whether users outside Australia are actively targeted (EU, UK or other obligations)
- [ ] Confirm there are no other service providers, analytics or tracking tools
- [ ] Remove the `noindex` tag and the draft notice from `privacy.html` when final

## Membership and pricing (not live)
The pricing section on the homepage shows indicative prices and disabled buttons.
See `docs/membership-architecture.md` for the proposed payment set-up.
- [ ] Confirm final prices and currency (indicative: A$19.95 monthly, A$203.49 for 12 months)
- [ ] Decide whether the 12-month plan renews automatically, and state it on the annual card
- [ ] Refund policy and published membership terms (the monthly card refers to "the published terms", which do not exist yet)
- [x] All 52 weeks are released in the app, so the 12-month plan matches the content available
- [ ] Add the payment provider to the Privacy Policy (sections 6 and 10) once chosen
- [ ] Update `about.html` "Tester limitations", which still describes a free tester
- [ ] Build and test checkout, cancellation, notifications and access control before enabling the buttons
- [ ] Get the regulatory classification of the app assessed (for example whether it counts as a medical device); the site no longer states one

## Testers
The website promises every tester their first two months of membership free at launch.
- [ ] Keep a list of every tester's email address (each sign-up arrives at hello@breathestrong.com.au)
- [ ] Add each one in App Store Connect under TestFlight
- [ ] At launch, create App Store offer codes (two months free) and Google Play promo codes, and email one to each tester
- [ ] Decide the cut-off: the offer is for men who became testers before launch

## At launch: switch the website back from testers to the free trial
The "Become a tester" wording is temporary, until the app is live in the stores (owner, 10 December 2026).
- [ ] Restore the seven-day free trial wording. It was removed in commit fe75acf ("No free trial: the offer is the tester
      program"); reversing that commit brings back the plan-card points, "How the free trial works", the two FAQ answers and
      the closing line.
- [ ] Change the buttons from "Become a tester" back to "Start your 7-day free trial", pointing at the App Store and Google Play
- [ ] Remove or reword the gold "Become a tester. First two months free." block, keeping the promise to existing testers
- [ ] Set up the seven-day trial on both plans in App Store Connect and Google Play
- [ ] Turn the "Coming to the app stores" buttons into store links
