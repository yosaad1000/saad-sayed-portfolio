# Saad Sayed — portfolio

Personal site for Saad Sayed, AI engineer and R&D engineer at Qbits Labs. The page is a static Next.js export: HTML, CSS, and JavaScript, with no server required at runtime.

All public copy lives in [`src/data/site.ts`](src/data/site.ts). Edit that file to change projects, experience, skills, and links. The phone number from the resume is intentionally omitted.

## Photo

The hero and footer circles, and the about portrait, use the wide square at `public/saad.jpg`. If the image fails to load, the frame falls back to the `SS` monogram.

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
4. Leave Output Directory empty. `next.config.ts` sets `output: "export"`, and Vercel finds `out/` on its own. Filling that field in with `out` breaks the build.
5. Deploy. No environment variables are required. Pushes to `main` deploy.

### Anywhere else

Upload the contents of `out/` to Netlify, GitHub Pages, Cloudflare Pages, S3, or nginx. Point the site root at that folder. With trailing slashes, `index.html` files resolve on their own. For a host that does not map extensionless URLs, the same files are still at paths such as `/work/omnivibe/`.

A 404 page is emitted as `out/404.html`.

## Motion

The page uses a warm off-white field, near-black type, and a small amber accent. Sections rise in as they enter the viewport, counters count up, the tech strip scrolls, and project cards reveal the stack on hover or focus. `prefers-reduced-motion: reduce` turns those transitions off. `Ctrl` or `⌘` plus `K` opens the command menu.

## Libraries

- Next.js, React, and Tailwind are MIT.
- Headlines and body use Inter Tight. Accent words use Instrument Serif. Eyebrows, stats, and small labels use Doto. Geist Mono is the supporting mono face. All four load through `next/font`.
