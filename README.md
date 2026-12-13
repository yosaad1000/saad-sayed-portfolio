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

`next build` writes the static site to `out/`. Preview it with any static file server that answers HTTP range requests, which the scroll scrub needs in order to move between frames:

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

The page is a black manga. Ink panels are linework and white screentone on black, made from frames of the clips. As a panel enters, it slides in, speed lines kick once on the impact card, the screentone shifts a step, and that card shakes slightly. The cursor stays the browser cursor.

Five clips play inside bordered panels at the side of a spread, scrubbed by scroll: the desk, the Sharingan eye, the kunai deflect, the ice run, and the finished Susanoo drawing the bow. They are not full-screen. Desktop files in `public/video/d` are 1920×1080, CRF 18. Viewports at 800px and under use `public/video/m` at 1280×720, CRF 23. A keyframe every six frames and no B-frames keeps seeks on the requested picture. A clip loads when the scroll nears it. Clips are muted and `playsinline`, shown in grayscale. The host has to answer range requests with 206, or the scrub stays on the first frame. `prefers-reduced-motion: reduce` shows the poster in `public/poster` and does not scrub or play the panel motion.

Regenerate the five scrubs from mezzanines named `desk`, `eye`, `clash`, `ice`, and `bow` with:

```bash
MEZZ_DIR=/path/to/clips node scripts/encode-scrub.mjs
```

## Libraries

- Next.js, React, and Tailwind are MIT.
- The display face is Dela Gothic One, through `next/font`. The body face is Geist.
