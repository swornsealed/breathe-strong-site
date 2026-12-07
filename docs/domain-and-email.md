# breathestrong.com.au: domain, hosting and email

The same arrangement as lotwarden.com.au. GitHub Pages serves the website, Cloudflare runs the
DNS and delivers the pages, and Cloudflare Email Routing forwards `hello@breathestrong.com.au` to
the owner's inbox. Nothing about that inbox is stored in this repository, which is public.

Do the steps in this order. Step 5 must come after steps 1 to 3: once the `CNAME` file is
published, the old `swornsealed.github.io/breathe-strong-site` address redirects to the new
domain, so the domain has to be working first.

## 1. Register the domain (done)
`breathestrong.com.au` is registered at Porkbun, in the same account as lotwarden.com.au.

| Field on the .com.au eligibility form | Entered |
|---|---|
| Owner Organization (registrant) | PALLADIUM LABS PTY LTD |
| Domain Relation Type | Company |
| Domain Identification Type | Australian Company Number |

Use the same three answers for any later .au registration, with the company's ACN as the number.
`breathestrong.au` has not been registered.

## 2. Add it to Cloudflare
1. Cloudflare dashboard, **Add a site**, enter `breathestrong.com.au`, choose the Free plan.
2. Cloudflare shows two nameservers. At the registrar, replace the domain's nameservers with
   those two. Cloudflare emails when the domain is active (minutes to a few hours).

## 3. DNS records
In Cloudflare, **DNS**, **Records**, add:

| Type | Name | Content |
|---|---|---|
| A | `@` | `185.199.108.153` |
| A | `@` | `185.199.109.153` |
| A | `@` | `185.199.110.153` |
| A | `@` | `185.199.111.153` |
| CNAME | `www` | `swornsealed.github.io` |

Those four addresses are GitHub Pages. Set all five to **DNS only** (grey cloud) for now.

## 4. Email
1. Cloudflare, `breathestrong.com.au`, **Email**, **Email Routing**, **Enable**. Accept the MX
   and SPF records it offers to add.
2. **Destination addresses**: the inbox already verified for lotwarden.com.au should be listed,
   because destination addresses belong to the Cloudflare account. If not, add it and click the
   link in the verification email.
3. **Routing rules**, **Create address**: `hello` forwards to that inbox.
4. Send a test message to `hello@breathestrong.com.au` from another account.

Email Routing only receives. A reply sent from the inbox comes from the inbox's own address,
as it does for LotWarden.

## 5. Publish the site on the domain
1. Publish the branch that contains the `CNAME` file to `main`.
2. GitHub, this repository, **Settings**, **Pages**: the custom domain shows
   `breathestrong.com.au`. Wait for the DNS check to pass and the certificate to be issued, then
   tick **Enforce HTTPS**.
3. Open `https://breathestrong.com.au` and `https://www.breathestrong.com.au`.

## 6. Match LotWarden's delivery through Cloudflare
lotwarden.com.au is proxied through Cloudflare. Once step 5 shows HTTPS working, switch the five
records from step 3 to **Proxied** (orange cloud) and set **SSL/TLS** to the same mode
lotwarden.com.au uses. If the site stops loading, switch back to DNS only: it works either way.

## 7. Afterwards
- Cloudflare Web Analytics: keep it off for this domain, or update section 11 of the privacy
  policy, which currently says the site has no analytics.
- Search engines: `robots.txt` and `sitemap.xml` are in place. Add the domain in Google Search
  Console when ready.
- The tester app stays at `swornsealed.github.io/breathe-strong` and is not affected.
