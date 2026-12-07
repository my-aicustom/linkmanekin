# Homepage CMS security

The Vercel adapter runs the homepage and its CMS endpoints on demand. Catalog, product landing pages, lookbook, articles, contact, error page and sitemap are built as static assets.

CMS writes require an authenticated, signed session and a matching request origin. Login attempts are limited per IP within each running instance. The session cookie is HTTP-only, SameSite Lax, and Secure over HTTPS. Production requires separate `CMS_ADMIN_PASSWORD` and `CMS_SESSION_SECRET` values. Use a repository-scoped GitHub token with Contents read/write for the configured content branch.

Uploads are capped at 2 MiB and checked by image signature. The CMS media endpoint serves them as JPEG, PNG, WebP or AVIF with `nosniff`. User-supplied images are loaded as browser images. Astro optimizes the known, bundled artwork.

Astro 5.18.2 and the compatible Vercel adapter 9.x remain pinned. The dependency audit reports upstream advisories including the [Astro image optimizer](https://github.com/advisories/GHSA-26w7-cxv4-gfx2) and [Vercel adapter path override](https://github.com/advisories/GHSA-mr6q-rp88-fx84). Sharp is overridden to 0.35.4 or later. Authorization is checked in each protected endpoint and on the admin page. A platform policy that restricts paths needs to account for the adapter advisory.
