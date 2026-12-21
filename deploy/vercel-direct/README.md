# Vercel direct-upload source

Build the upload package from the current `app/` source before deployment:

```sh
node deploy/vercel-direct/build.js
```

The script creates the direct-entry pages and refreshes the Brotli-compressed asset handler. Deploy these three files using the full Vercel file paths shown:

- `src/app/api/serve.js` — allowlisted handler with a Brotli-compressed copy of the 12 current app assets.
- `src/app/index.html` — landing page with styles and scripts loaded through `/api/serve?file=…`.
- `src/app/progress.html` — build log page using the same asset endpoint.

The entry pages are self-contained apart from the handler endpoint, so this direct-upload version does not need `vercel.json` rewrites. The Supabase Auth redirect allowlist includes the deployment's production origin. Vercel SSO protection remains enabled for non-custom domains.
