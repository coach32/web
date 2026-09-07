# Deploying Cardboard Kings to Hostinger

The site is a Vite + React single-page app. There is no server-side runtime:
the build produces plain HTML, CSS and JS, and all dynamic data comes from the
hosted NCB proxy on AWS Lambda. That means it runs on **Hostinger shared
hosting** (Premium/Business Web Hosting) with nothing to configure beyond
uploading files — no Node.js runtime, no VPS required.

## 1. Build the upload package

```bash
cd cardboard-kings
npm install
npm run package:hostinger
```

This produces `cardboard-kings-hostinger.zip` containing:

```
index.html
.htaccess
assets/index-<hash>.css
assets/index-<hash>.js
```

Source maps are stripped from the package — they add ~1.8 MB and expose the
unminified source.

## 2. Upload to Hostinger

**Option A — hPanel File Manager (fastest for a one-off deploy)**

1. hPanel → **Websites** → select the domain → **File Manager**.
2. Open `public_html`.
3. Delete the Hostinger placeholder (`default.php` / a stock `index.html`) if
   this is a fresh account. Leave any existing `.well-known` folder alone.
4. **Upload** `cardboard-kings-hostinger.zip` into `public_html`.
5. Right-click the zip → **Extract** → extract into `public_html`.
6. Delete the zip.

The files must sit *directly* in `public_html`, not in
`public_html/cardboard-kings-hostinger/`. If the extract created a subfolder,
move the contents up one level.

**Option B — FTP**

Connect with the credentials from hPanel → **Files** → **FTP Accounts** and
upload the *contents* of `dist/` into `public_html`. Make sure your FTP client
is set to show hidden files, or `.htaccess` will be silently skipped.

**Option C — automated on push** — see section 5.

## 3. Turn on SSL

hPanel → **Websites** → **Security** → **SSL**. Hostinger issues a free
Let's Encrypt certificate; once it shows *Active*, enable **Force HTTPS**.

Use that toggle rather than the redirect rules in `.htaccess` — those rules are
included but commented out, because enabling them before the certificate is
active redirects visitors to a broken `https://` URL.

## 4. Verify

- `https://yourdomain.com` loads the homepage.
- Navigation works: `https://yourdomain.com/#/shop`, `/#/sell`, `/#/login`.
- Hard-refresh a deep link — it should load, not 404.
- DevTools → Network: the CSS/JS respond `200` and carry
  `Cache-Control: public, max-age=31536000, immutable`.
- DevTools → Console: no errors. Product data is fetched from the Lambda proxy
  at `rmvzorxcl35mttidiexhtp5g2m0hpsqo.lambda-url.us-east-2.on.aws`, so that
  origin must allow your Hostinger domain via CORS — see *Known follow-ups*.

## 5. Automated deploys (optional)

`.github/workflows/deploy-cardboard-kings.yml` builds the site and pushes it to
Hostinger over FTP. It is **manual-dispatch only** until you add the secrets, so
it will not fire on an unconfigured repo.

Add these repository secrets (Settings → Secrets and variables → Actions):

| Secret | Where to find it | Example |
| --- | --- | --- |
| `HOSTINGER_FTP_SERVER` | hPanel → Files → FTP Accounts → *FTP hostname* | `ftp://82.197.x.x` |
| `HOSTINGER_FTP_USERNAME` | same page | `u123456789.yourdomain.com` |
| `HOSTINGER_FTP_PASSWORD` | set/reset on that page | |

Then run the workflow from the **Actions** tab, or set `on: push` once you have
seen it succeed once by hand.

The workflow deploys to `/public_html/`. If the domain is an addon domain, that
path is `/domains/yourdomain.com/public_html/` instead — adjust
`server-dir` in the workflow.

## 6. Redeploying

Re-run `npm run package:hostinger` and repeat step 2, or re-run the workflow.
Asset filenames are content-hashed and `index.html` is served with
`Cache-Control: no-cache`, so visitors pick up a new deploy on their next page
load without a hard refresh.

## What `.htaccess` does

Vite writes it into `dist/` automatically from `public/.htaccess`:

- **SPA fallback** — routes unknown paths to `index.html`. The app currently
  uses `HashRouter`, so links look like `/#/shop` and work without rewrites;
  these rules keep real paths working if the router is ever switched to
  `BrowserRouter`.
- **Compression** — gzip for HTML/CSS/JS/JSON/SVG.
- **Caching** — one year for hashed assets, no-cache for `index.html`.
- **Security headers** — `X-Content-Type-Options`, `Referrer-Policy`,
  `X-Frame-Options`, `Permissions-Policy`.

## Known follow-ups

These are pre-existing in the uploaded project, not introduced by the
deployment setup:

1. **Placeholder SEO URLs.** `index.html` still has
   `og:url` / JSON-LD `url` set to `https://example.com`. Replace with the real
   domain before launch or social previews and structured data will be wrong.
2. **CORS on the backend proxy.** The app calls the Lambda proxy with
   `credentials: 'include'`. That origin must return
   `Access-Control-Allow-Origin: https://yourdomain.com` (an exact origin, not
   `*`, since credentials are sent) or every data call fails once live.
3. **Failing tests.** `npm test` reports 6 of 8 failing — the cart and auth
   tests assert a context shape (`cart.length`, an array) that
   `CartContext` does not expose. Pre-existing; does not affect the build.
4. **Bundle size.** One 492 kB JS chunk (131 kB gzipped). Fine to launch;
   route-level `React.lazy` would cut first paint if it matters later.
5. **Hash URLs and SEO.** `HashRouter` means crawlers see a single URL. If
   organic search matters for the shop pages, switch to `BrowserRouter` — the
   `.htaccess` rewrite already supports it.
