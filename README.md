# PinPixl

Free online photo tools: geotag photos (add GPS and local SEO metadata), view and remove EXIF data, find where a photo was taken, convert HEIC/WebP/AVIF and other formats, resize and compress images, and make PDFs from images. The site is available in 13 languages.

Built with Next.js (App Router), React 19, Tailwind CSS 4 and sharp. Most tools run entirely in the browser; the server handles geotag writing, format fallbacks, geocoding and fetching images from a URL.

## Run locally

Requires Node.js 20 or newer.

```bash
npm install
cp .env.example .env.local   # then fill in the values you need
npm run dev
```

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the dev server |
| `npm run build` / `npm start` | Production build and server |
| `npm run lint` | ESLint |
| `npm run typecheck` | TypeScript check |
| `npm run test:api [baseUrl]` | API smoke and security tests against a running server (default `http://localhost:3123`) |

## Project layout

- `app/(site)/` – English pages at the site root, with their own root layout
- `app/[lang]/` – localized pages (`/de`, `/ar/remove-exif-data`, ...), prerendered per language
- `app/api/` – server routes (geotag writing, conversion, geocoding, URL image extraction, AI)
- `components/` – tool UIs and layout; `components/layout/RootDocument.tsx` is the shared `<html>` shell
- `lib/` – image I/O, EXIF, metadata stripping, i18n, SEO content, SSRF-safe fetch, rate limiting

## Configuration

See `.env.example`. Everything is optional except `NEXT_PUBLIC_SITE_URL` in production.
AI features stay off unless `NEXT_PUBLIC_ENABLE_AI=true` and `GEMINI_API_KEY` are set.

Rate limits and the Nominatim throttle are kept in memory, so on serverless hosting each instance counts separately. For a hard global limit, move them to a shared store such as Upstash Redis.
