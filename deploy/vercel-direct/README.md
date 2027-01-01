# Vercel direct-upload source

Regenerate the direct-upload package from the current `app/` source before deployment:

```sh
node deploy/vercel-direct/build.js
```

The builder copies every top-level product HTML route and places supported app CSS, JavaScript, icons, images, fonts, JSON, and vendor license text in an allowlisted Brotli bundle behind one small serverless handler. Text assets stay UTF-8; binary assets are Base64-encoded inside the compressed bundle and served as their original bytes. HTML asset references are rewritten to `/api/serve?file=…`; app routes such as friends, connect, and public-share pages remain ordinary static HTML paths.

Upload the generated files under `deploy/vercel-direct/app/` using the corresponding Vercel paths:

- `api/serve.js` — allowlisted asset handler and compressed app asset bundle.
- `index.html` — main Alpha app.
- `progress.html` — product build log.
- `friends.html` — friends, QR, and social check-in page.
- `connect.html` — QR friend-request route.
- `share.html` — public plan-share route.

The handler rejects unknown assets and non-GET/HEAD methods. The generated `vercel.json` carries the short activity-share rewrites (`/a/:shareId`, `/c/:shareId`, and `/s/:shareToken`) to `share.html`. The Supabase Auth redirect allowlist must include the deployment's production origin. Keep Vercel SSO protection enabled for non-custom domains. This packaging is separate from the standard `app/` Vercel deployment; do not treat a local package build as a deployment or database validation.
