# Saad Sayed — portfolio

Personal site for Saad Sayed, AI engineer and R&D engineer at Qbits Labs. The page is a static Next.js export: HTML, CSS, and JavaScript, with no server required at runtime.

All public copy lives in [`src/data/site.ts`](src/data/site.ts). Edit that file to change projects, experience, skills, and links. The phone number from the resume is intentionally omitted.

## Develop

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Build

```bash
npm run build
```

`next build` writes the static site to `out/`. Preview it with any static file server:

```bash
npx serve out
```

Routes use trailing slashes (`/work/omnivibe/`), so a host can serve `out/work/omnivibe/index.html` without rewrite rules.

## Deploy

### Vercel

1. Import the GitHub repository.
2. Framework preset: Next.js.
3. Build command: `npm run build`.
4. Output directory: `out`.
5. Deploy. No environment variables are required.

If the project was previously configured as a Node server, set the output directory to `out` so Vercel publishes the static export.

### Anywhere else

Upload the contents of `out/` to Netlify, GitHub Pages, Cloudflare Pages, S3, or nginx. Point the site root at that folder. With trailing slashes, `index.html` files resolve on their own. For a host that does not map extensionless URLs, the same files are still at paths such as `/work/omnivibe/`.

A 404 page is emitted as `out/404.html`.

## Motion

The intro, smooth scroll (Lenis), scroll-linked project reel (GSAP ScrollTrigger), and WebGL field turn off when the visitor has `prefers-reduced-motion: reduce`. The project reel also falls back to a normal document on narrow screens.

## Libraries

- Next.js, React, and Tailwind are MIT.
- Lenis, Three.js, and React Three Fiber are MIT.
- GSAP is used under its standard no-charge license: https://gsap.com/standard-license.
