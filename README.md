# White‑Label Courses Platform

A customizable, multi‑tenant courses platform built with Next.js (App Router), TypeScript, Tailwind CSS, and Prismic Slice Machine. It supports localized routes, per‑client branding/themes from CMS content, and data integrations with Supabase and Airtable. Production deployment is optimized for Netlify with branch‑based subpath routing.

Based on the HN Prismic Boilerplate: https://github.com/heynovaio/hn-prismic-boilerplate-2025


## Table of Contents

- Overview
- Features
- Tech Stack
- Project Structure
- Routing and i18n
- Theming and Branding
- Data Integrations
  - Supabase
  - Airtable
- Prismic and Slices
- Environment Variables
- Scripts
- Local Development
- Deployment (Netlify)
- Coding Standards
- Troubleshooting


## Overview

This platform delivers white‑label course content using a client‑specific subpath strategy and locale‑prefixed routes. Content is serviced by Prismic; UI is composed from reusable Slices. The app enforces a locale prefix via middleware and resolves per‑client assets and colors from a Prismic “globals” document.


## Features

- Next.js 15 App Router with TypeScript
- Locale‑prefixed routing and automatic locale detection
- Multi‑tenant "subpath" strategy for branch deploys on Netlify
- Prismic CMS with Slice Machine and local Slice Simulator
- Theming via CMS‑driven CSS variables (per client)
- Airtable integration (server routes + React Query hooks)
- Supabase integration (client + optional table name prefixing)
- Tailwind CSS design system
- Google Analytics integration


## Tech Stack

- Framework: Next.js 15 (App Router)
- Language: TypeScript, React 19
- Styling: Tailwind CSS
- CMS: Prismic + Slice Machine
- Data: Supabase, Airtable
- State/Data fetching: TanStack React Query
- Build/Tooling: ESLint, Prettier
- Hosting: Netlify (primary)


## Project Structure

Key directories only:

- src/app/ — App Router pages, API routes, and layout
  - [lang]/ — locale prefixed routes (e.g., /en/, /en-ca/)
    - modules/ — module listing
    - [uid]/ — generic page UID
  - api/ — serverless routes (e.g., Airtable, auth)
  - slice-simulator/ — local Slice Machine simulator route
  - layout.tsx, globals.css — root layout and global styles
- src/components/ — UI components (Layout, Menus, Lists, etc.)
- src/providers/ — React context providers (Auth, Feedback, React Query)
- src/slices/ — Prismic slices
- src/utils/ — utilities (Prismic, Supabase, Airtable, routing, etc.)
- src/constants/ — languages and filters
- src/middleware.ts — locale detection and prefix enforcement
- scripts/ — utility scripts (e.g., Slice Machine config generation)


## Routing and i18n

- Locale detection is handled in middleware (src/middleware.ts) using @formatjs/intl-localematcher and negotiator.
- All app routes are prefixed with a locale (e.g., /en, /en-ca). Requests missing a locale are redirected to a best match.
- Prismic route resolvers (src/prismicio.ts) map document types to clean paths:
  - page → /:lang?/:uid (home handled via uid: home)
  - module_hub_page → /:lang?/modules
  - lesson_* pages → /:lang?/modules/:parent/:uid

Subpath strategy:
- During development, a subpath may be part of the URL depending on NEXT_PUBLIC_SUBPATH_NAME and next.config.ts basePath/assetPrefix logic.
- SubpathTracker stores the active subpath in localStorage at runtime for use by client‑side utils (e.g., Airtable base path, link fixing).
- Netlify redirects/proxies support serving per‑branch subpaths.


## Theming and Branding

- RootLayout (src/app/layout.tsx) resolves CSS variables from a Prismic "globals" singleton document and applies them to :root.
- Colors are adjusted via colord to derive light/dark variants.
- Tailwind theme consumes these CSS variables for consistent theming.


## Data Integrations

### Supabase

- Client created via src/utils/supabaseClient.ts
- Optional table prefixing via src/utils/supabaseTables.ts with NEXT_PUBLIC_SUPABASE_TABLE_PREFIX

### Airtable

- Server routes in src/app/api/airtable/route.ts support GET and POST for fetching and updating records (requires AIRTABLE_API_KEY and AIRTABLE_BASE_ID).
- React Query hooks in src/utils/airtable.ts: useGetAirtableRecord, useUpdateAirtableRecord, useAppendToMultiSelectField
- The Airtable base path adapts to environment and subpath conditions to work across local dev, branch deploys, and main production.


## Prismic and Slices

- Prismic client and route resolvers in src/prismicio.ts
- Slice Machine (slice-machine-ui) used for slice development.
- Local slice simulator at /slice-simulator (src/app/slice-simulator/page.tsx)
- Repository name is read from NEXT_PUBLIC_PRISMIC_ENVIRONMENT or slicemachine.config.json; PRISMIC_ACCESS_TOKEN is passed via next.config.ts env.
- scripts/generate-slicemachine-config.cjs ensures the simulator and repository config are in sync for the current environment.


## Environment Variables

Set these in your .env (or in Netlify’s environment settings). Only include NEXT_PUBLIC_* keys in the browser; others are server‑only.

Prismic:
- NEXT_PUBLIC_PRISMIC_ENVIRONMENT — repository name/environment
- PRISMIC_ACCESS_TOKEN — optional access token
- NEXT_PUBLIC_SLICE_SIMULATOR_URL — simulator origin (defaults to http://localhost:3000)

Branding / Routing:
- NEXT_PUBLIC_CLIENT_NAME — client brand label used in UI titles
- NEXT_PUBLIC_SUBPATH_NAME — subpath identifier used for basePath/assetPrefix and Netlify branch deploys

Auth / Dev:
- NEXT_PUBLIC_LOGIN_URL — external auth endpoint for login redirects
- NEXT_PUBLIC_ENABLE_DEV_MODE — "true" to enable dev mode paths
- NEXT_PUBLIC_DEV_TOKEN — dev JWT for bypass paths (if used)
- NEXT_PUBLIC_DEV_USER_ID — dev user ID
- NEXT_PUBLIC_DEV_USER_TYPE — dev user type
- JWT_SECRET — server‑side JWT secret for verification

Supabase:
- NEXT_PUBLIC_SUPABASE_URL — Supabase project URL
- NEXT_PUBLIC_SUPABASE_ANON_KEY — Supabase anon key
- NEXT_PUBLIC_SUPABASE_TABLE_PREFIX — optional prefix for table names

Airtable:
- AIRTABLE_API_KEY — Airtable API key
- AIRTABLE_BASE_ID — Airtable base ID
- AIRTABLE_MODULES_COMPLETED_FIELD_ID — field ID used for module completion tracking


## Scripts

Package scripts:
- dev — run Next.js + Slice Machine together
- start — alias for dev (Next.js + Slice Machine)
- next:dev — Next.js dev server only
- build ��� Next.js build
- next:start — Next.js production server
- lint — run ESLint
- format — run Prettier write
- slicemachine — start Slice Machine UI
- dev:<client> — convenience scripts that copy env/.env.<client> to .env, generate Slice Machine config, and run dev
  - Available: ufli, quiz, tfpb, svc501, calming, teacher-orientation


## Local Development

Prerequisites:
- Node.js 18+ and Yarn 1.x

Install dependencies:

```bash
yarn install
```

Option A: generic dev (expects a preconfigured .env)

```bash
yarn dev
```

Option B: client‑specific dev (copies a preset .env)

```bash
yarn dev:ufli
# or yarn dev:quiz, yarn dev:tfpb, yarn dev:svc501, yarn dev:calming, yarn dev:teacher-orientation
```

This concurrently runs Next.js and Slice Machine. The script also runs scripts/generate-slicemachine-config.cjs to sync Prismic config for the selected environment.

Visit:
- App: http://localhost:3000
- Slice Machine: http://localhost:9999 (default)


## Deployment (Netlify)

Build settings (netlify.toml):
- command: node scripts/generate-slicemachine-config.cjs && yarn build
- publish: .next

Key redirects (netlify.toml):
- Proxy runtime Next.js assets: /_next/* → /_next/:splat
- Proxy API and auth routes: /api/* → /api/:splat, /auth/* → /auth/:splat
- Branch subpath strategy:
  - Examples:
    - /:subpath/_next/static/* → https://:subpath--white-label-courses-platform.netlify.app/_next/static/:splat
    - /:lang/:subpath/:page → https://:subpath--white-label-courses-platform.netlify.app/:lang/:page/
  - These rules allow serving client branches under a shared production host using subpaths.

Environment configuration in Netlify:
- Set NEXT_PUBLIC_PRISMIC_ENVIRONMENT, PRISMIC_ACCESS_TOKEN (if needed)
- Set NEXT_PUBLIC_SUBPATH_NAME for branch deploys (corresponds to the branch/client identifier)
- Set Airtable and Supabase variables as described above

Notes:
- Some redirects are intended only for the main branch as comments in netlify.toml indicate.
- next.config.ts derives basePath and assetPrefix using NEXT_PUBLIC_SUBPATH_NAME and NODE_ENV for correct asset URLs across environments.


## Coding Standards

- TypeScript and ESLint (eslint-config-next) configured in eslint.config.mjs
- Tailwind CSS configured in tailwind.config.ts (design tokens sourced from CSS variables)
- Prettier for formatting

Run checks:

```bash
yarn lint
yarn format
```


## Troubleshooting

- 404 or broken assets on branch deploys
  - Ensure NEXT_PUBLIC_SUBPATH_NAME is set for that branch and matches redirect rules
  - Verify next.config.ts basePath/assetPrefix behavior is correct for the environment
- Slice Machine repo not found
  - Ensure NEXT_PUBLIC_PRISMIC_ENVIRONMENT is set and scripts/generate-slicemachine-config.cjs executed during build/dev
- Airtable requests fail
  - Confirm AIRTABLE_API_KEY and AIRTABLE_BASE_ID are set
  - Check that the computed base path matches your environment (see src/utils/airtable.ts)
- Supabase client errors
  - Confirm NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY


## Acknowledgements

- Next.js: https://nextjs.org/
- Prismic: https://prismic.io/
- TanStack Query: https://tanstack.com/query
- Tailwind CSS: https://tailwindcss.com/
- Netlify: https://www.netlify.com/
