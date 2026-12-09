# Solomons Attorneys Website

Static website (HTML5, CSS3, vanilla JavaScript) with a Cloudflare Pages Function that sends consultation enquiries through Resend. No database. No build step.

**Hosting:** GitHub + Cloudflare Pages. **Build output directory:** `public`. **Build command:** none.

## Project structure
```
public/        website pages, assets, robots.txt, sitemap.xml, _headers
functions/api/contact.js   enquiry form handler (POST /api/contact)
.dev.vars.example          local environment variable template
```

## Temporary items to replace before launch
| Item | File | Notes |
|---|---|---|
| Logo | `logo.png`, `logo-mark.png`, `favicon.png` in `public/assets/images/` | Made from the firm's supplied logo (full logo in the footer, scales emblem in the header and favicon). Replace with a transparent-background or vector version if the firm has one. |
| Hero photo | `public/assets/images/hero.webp` | Supplied gavel, scales and law-books photo (1920 px wide). |
| About photo | `public/assets/images/about.webp` | Cropped from the supplied handshake photo. Swap for a photo of the firm's own office when available. |
| Service photos | `public/assets/images/service-*.webp` | Supplied photos, one per practice area. Confirm you hold the rights to use all supplied images. |
| Team photos | `public/assets/images/team/` | 400x500 WebP portraits when real profiles are supplied. |
| Domain | all `.html`, `sitemap.xml`, `robots.txt` | Find and replace `https://www.example.com` with the real domain. |
| Turnstile site key | `public/contact.html` | Replace `YOUR_TURNSTILE_SITE_KEY`. |
| Maps | `contact.html` | Uses a Google Maps search link from the supplied address. Add an official embed only once the firm confirms its listing. |
Use real, licensed photography (the firm's own, or a stock licence). Add descriptive `alt` text to any new image.

## Content that needs the firm's approval
- Vision and Mission (proposed wording) on `about.html`.
- `privacy.html` and `disclaimer.html` are drafts. Have the firm (and a lawyer familiar with Botswana's Data Protection Act) review them, then delete the "Draft for review" notice.
- Optional practice areas (family, criminal, labour, debt collection, property, wills, ADR) are only listed in an HTML comment in `services.html`. Do not publish until the firm confirms them.
- Team profiles: `team.html` holds a ready-to-use template in a comment. No attorneys have been invented.

## Deployment (step by step)
**1. Download.** Download and unzip the project so you have the `solomons-attorneys` folder.

**2. Upload to GitHub.**
1. Create a free account at github.com, click **New repository**, name it `solomons-attorneys`, set it to Private, click **Create repository**.
2. Click **uploading an existing file**, drag in everything inside the project folder (`public`, `functions`, `.gitignore`, `.dev.vars.example`, `README.md`) and click **Commit changes**. Check that the `public` and `functions` folders appear at the top level of the repository. (Hidden files such as `.gitignore` may need to be uploaded with GitHub Desktop or the command line.)

**3. Connect to Cloudflare Pages.**
1. Sign up at dash.cloudflare.com. Go to **Workers & Pages > Create > Pages > Connect to Git**.
2. Authorise GitHub and choose the repository.

**4. Build settings.** Framework preset: **None**. Build command: leave empty. **Build output directory: `public`**.

**5. Deploy.** Click **Save and Deploy**. You get a free `*.pages.dev` address to preview.

**6. Custom domain.** In the Pages project open **Custom domains > Set up a domain**, enter your domain (e.g. `solomonsattorneys.co.bw`) and follow the prompts.

**7. DNS.** If the domain's DNS is on Cloudflare, records are added automatically. Otherwise either move the domain's nameservers to Cloudflare (recommended; Cloudflare shows the two nameservers to use at your registrar) or add the CNAME record Cloudflare displays at your current DNS host. Allow up to 24 hours.

**8. Resend email.**
1. Create an account at resend.com. Under **Domains > Add Domain**, enter your domain.
2. Add the DNS records Resend shows (SPF, DKIM, optionally DMARC) in Cloudflare DNS and click **Verify**.
3. Under **API Keys**, create a key with "Sending access". Copy it once; it is shown only one time.

**9. Environment variables.** In Cloudflare: Pages project > **Settings > Variables and Secrets > Production**. Add (use "Encrypt"/secret for keys):
| Name | Value |
|---|---|
| `RESEND_API_KEY` | your Resend key |
| `CONTACT_TO_EMAIL` | `rasroots@hotmail.com` |
| `CONTACT_FROM_EMAIL` | `Solomons Attorneys <enquiries@yourdomain.com>` (must be on the verified domain) |
| `TURNSTILE_SECRET_KEY` | secret from Turnstile (below) |
Then redeploy (**Deployments > Retry deployment**) so the variables apply.

**Cloudflare Turnstile (spam protection).** Cloudflare dashboard > **Turnstile > Add widget**. Add your domain, mode "Managed". Copy the **Site Key** into `public/contact.html` (replace `YOUR_TURNSTILE_SITE_KEY`, commit the change) and the **Secret Key** into `TURNSTILE_SECRET_KEY`. For local testing use site key `1x00000000000000000000AA` and secret `1x0000000000000000000000000000000AA`. Hotmail/Outlook may place the first enquiries in Junk: mark them "Not junk".

**10. Test the enquiry form.** Submit a test enquiry on the live site. Confirm the email arrives at rasroots@hotmail.com (check Junk), that replying goes to the sender's address, and that a failed send (e.g. temporarily wrong API key) shows an error and not a success message.

**11. Test phone and WhatsApp.** On a phone tap the header number, the mobile Call Us bar, and every WhatsApp button; confirm the prefilled message appears on the hero and consultation buttons.

**12. Google Search Console.** Go to search.google.com/search-console > Add property > Domain. Verify via the DNS TXT record (or paste the HTML tag into the commented line in each page's `<head>`). Then **Sitemaps > Add** `sitemap.xml`. Replace the `example.com` placeholder first.

## Local preview
```
npm i -g wrangler
cp .dev.vars.example .dev.vars   # fill in values
npx wrangler pages dev public
```

## Pre-launch checklist
- [ ] Real logo, hero, about and team images in place, each under 250 KB
- [ ] `https://www.example.com` replaced everywhere; sitemap and canonical URLs correct
- [ ] Vision, Mission, Privacy Policy and Disclaimer approved by the firm; draft notices removed
- [ ] Mahalapye address added only if the firm supplies it
- [ ] Optional practice areas stay hidden unless confirmed
- [ ] Form: valid submission delivers; empty/invalid fields show errors; honeypot and Turnstile work; success shown only after real success
- [ ] Reply-To equals the enquirer's email
- [ ] No API keys in the repository or page source
- [ ] Header phone button, mobile bar and floating WhatsApp button work; WhatsApp does not cover content
- [ ] Hamburger menu works on phone; keyboard navigation and focus are visible
- [ ] Test on Chrome, Safari, Edge, Firefox; phone, tablet, laptop
- [ ] Lighthouse: Performance, Accessibility, SEO, Best Practices above 90
- [ ] 404 page displays; robots.txt and sitemap.xml load
- [ ] Sitemap submitted to Google Search Console

## Notes
- Copyright year updates automatically. No social media links are included (none verified).
- SEO is built in (titles, descriptions, Open Graph, LegalService schema), but no ranking can be guaranteed.
- Security headers and a Content-Security-Policy are in `public/_headers`. If you add new third-party scripts, update the policy.
