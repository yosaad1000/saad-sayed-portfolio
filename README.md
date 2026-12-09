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

The home page is a scroll-scrubbed frame sequence. Lenis smooths the scroll and GSAP ScrollTrigger pins the canvas. Desktop frames live in `public/cinema/d` (960px, 12fps). Viewports at 800px and under use `public/cinema/m` (560px, 8fps). `prefers-reduced-motion: reduce` shows the stills in `public/cinema/still` and does not scrub.

Regenerate the frames from the source clips with:

```bash
CLIP_DIR=/path/to/clips node scripts/extract-frames.mjs
```

## Easter eggs

These are interface jokes, not biography.

- After the kunai scene, the buttons 火遁, 天照, and 麒麟 play fire, black flame, and lightning. Typing `katon`, `amaterasu`, or `kirin` does the same.
- The Konami code (Up Up Down Down Left Right Left Right B A) toggles a Sharingan cursor. The 開眼 button in the eye chapter does the same.
- Triple-click the kunai index for Kirin.
- Five small leaf marks are hidden on the page. Finding all five shows a crest.

## Libraries

- Next.js, React, and Tailwind are MIT.
- Lenis is MIT.
- GSAP is used under its standard no-charge license: https://gsap.com/standard-license.
- The Japanese display subset is Zen Old Mincho, SIL Open Font License. See `src/fonts/OFL.txt`.
