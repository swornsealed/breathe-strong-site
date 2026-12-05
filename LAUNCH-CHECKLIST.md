# Breathe Strong: what must be confirmed before the Privacy Policy is final

`privacy.html` is a draft. Every item below shows as "To be confirmed" on the page or as a
`TODO (owner)` comment in the source. Nothing here may be guessed.

## Details to supply
- [x] Operator: Craig MacKenzie, an individual (5 December 2026). Update when a company takes over the app.
- [x] Location: Queensland, Australia (5 December 2026)
- [ ] Privacy contact email (also used on `about.html` under Contact and support)
- [ ] Support contact for the tester
- [ ] Effective date and last-updated date
- [x] Who develops Breathe Strong: Craig, medical scientist, Australia (first name only, by his choice)
- [ ] Legal business name, and the Australian state, for `about.html` and the Privacy Policy

## Facts to verify in the Firebase console (project `breathe-strong-a0c3a`)
- [ ] Database hosting region
- [x] Database security rules: read on 5 December 2026. `users/{uid}` is readable and writable only by that account; `rankings` is public to read and owner-only to write; `consents` is create-only. The policy says so (section 7).
- [x] Administrator access: the operator only; he can technically read records, and the policy says so (sections 3 and 7)
- [x] Encryption: the policy states only Firebase's defaults (encrypted connection, encrypted at rest by Google)
- [x] Cloud retention: until the user deletes the account; no automatic deletion of inactive accounts
- [ ] Backup retention
- [x] Scope of "Delete my account": since 5 December 2026 the app deletes the rankings entry, the records
      document, the phone copy and the Firebase Authentication sign-in account. The policy says so (section 9).
- [ ] Whether the project keeps database backups after a deletion, and for how long (section 9)
- [ ] Sign in with Apple: revoke the Apple login on deletion (needs a Sign in with Apple key in Firebase)

Checked during drafting: a signed-out request to read a user document was refused by the database
(permission denied). That is one check, not a review of the rules.

## Hosting move to Cloudflare
The policy says the website is on GitHub Pages at present and is moving to Cloudflare. Update section 2 and section 10 once the move is done. `about.html` already says Cloudflare.
- [ ] Connect this repository in Cloudflare (Workers & Pages, create a Pages project, no build
      command, output directory `/`)
- [ ] Confirm Cloudflare Web Analytics is OFF, or update section 11 of the policy to disclose it
- [ ] Replace `https://swornsealed.github.io/breathe-strong-site/` in the `canonical` and `og:url`
      tags of `index.html`, `about.html`, `privacy.html` and `program.html` with the new address
- [ ] Decide whether the tester app also moves. The policy currently says it is served from
      GitHub Pages (sections 2 and 10). If it moves, Google sign-in needs the new domain added in
      Firebase Authentication's authorised domains.
- [ ] Switch off GitHub Pages for this repository, or redirect it, once Cloudflare is live

## iPhone app (added 5 December 2026)
The policy now covers the iPhone app: Sign in with Apple, the overnight sleep recorder, Apple Health, the world
rankings and the consent record. These were written from the app's code and should be read by the owner.
- [ ] Read sections 2, 5, 8, 9 and 10 and confirm they match how the app behaves
- [ ] Confirm the consent record (Firestore `consents`) is to be kept after an account is deleted, as section 8 says
- [ ] Link the final policy from inside the app (sign-in screen and Settings) and enter its address in App Store Connect
- [ ] Complete App Privacy in App Store Connect to match section 2

## Legal review
- [ ] Assess obligations under Australian privacy law for health information; no compliance is claimed
- [ ] The app will be available worldwide (owner, 5 December 2026). Get EU and UK obligations for health information assessed before marketing there; section 12 states the facts only and claims no compliance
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
