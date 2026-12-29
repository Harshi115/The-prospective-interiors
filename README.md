# The Prospective Interiors

A luxury architecture and interiors website with a Next.js frontend and a Strapi CMS. Includes a project portfolio, sector filters, project details, editorial content, careers and inquiry forms.

## Project structure

| Directory | Purpose |
| --- | --- |
| `frontend/` | Next.js 16 / React frontend and server-side form routes |
| `cms/` | Strapi 5 content management backend |

## Local development

Use Node.js 22 LTS and npm.

```bash
cd cms
npm ci
npm run develop
```

In a separate terminal:

```bash
cd frontend
npm ci
cp .env.example .env.local
npm run dev
```

The frontend runs on port 3000 and Strapi on port 1337 by default. Configure the CMS and publish its content before testing the site. See `frontend/.env.example` for configuration. Keep credentials out of Git.

## Deployment on Vercel

- Import this repository and set **Root Directory** to `frontend`.
- Select Next.js and Node.js 22; use `npm ci` and `npm run build`.
- Set `NEXT_PUBLIC_STRAPI_URL` to the actual public HTTPS URL of your live CMS and media host. Set `STRAPI_INTERNAL_URL` separately if needed.
- Provide a server-only `STRAPI_API_TOKEN` with only the necessary permissions to read published content and create inquiries/applications. Never expose that token publicly or allow public reads of personal submissions.
- Host Strapi separately on a long-running service with persistent database and media storage; the Vercel frontend does not host Strapi.
- Optional notification integrations may be configured using the environment keys in `frontend/.env.example`. Leave them unset until verified.
- Resume uploads are disabled by default. Enable `CAREERS_PRIVATE_UPLOADS_ENABLED` only after verifying that uploads are stored privately with restricted access.
- The inquiry form retains the selected project type in its message until the CMS project-type enumeration can be migrated.

**Production frontend:** [the-prospective-interiors-ip71.vercel.app](https://the-prospective-interiors-ip71.vercel.app/).

The frontend defaults to a **portfolio preview** in production, with clearly labelled design studies and images selected from existing repository assets. No client names, completion dates or project claims are invented; inquiry and careers forms are disabled in preview to avoid collecting personal data.

When a persistent Strapi host and database are ready, set server-side `CMS_MODE=live`, then configure the HTTPS CMS URL, token, published entries and private media storage. Live CMS records automatically replace the sample portfolio. In local development the CMS runs by default (`CMS_MODE=demo` enables preview).

## Testing

```bash
cd frontend
node --experimental-strip-types --test tests/cms.test.mjs
npm run build
```

Check CMS publishing, media display, real inquiry and application delivery, and the production deployment before launch. CMS failures are handled explicitly rather than reported as successful submissions.

Developed by Harshita & Kuber.

© 2026 The Prospective Interiors. All rights reserved.
