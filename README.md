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
4. Output directory: `out`.
5. Deploy. No environment variables are required.

If the project was previously configured as a Node server, set the output directory to `out` so Vercel publishes the static export.

### Anywhere else

Upload the contents of `out/` to Netlify, GitHub Pages, Cloudflare Pages, S3, or nginx. Point the site root at that folder. With trailing slashes, `index.html` files resolve on their own. For a host that does not map extensionless URLs, the same files are still at paths such as `/work/omnivibe/`.

A 404 page is emitted as `out/404.html`.

## Motion

The home page scrubs real video. Scroll position sets a target `currentTime` on an all-intra H.264 file (a keyframe on every frame), and a requestAnimationFrame loop lerps toward that time. Each chapter is one file in `public/video/d` (960px). Viewports at 800px and under use the lighter copies in `public/video/m` (540px). Clips are muted and `playsinline`. `prefers-reduced-motion: reduce` shows the stills in `public/still` and does not scrub or start WebGL. The contact block stays hidden until the finale arrow hits, except when motion is reduced or JavaScript has not run.

A Three.js layer sits over the picture: Katon fire in the fire chapter, Amaterasu on the eye chapter, Chidori lightning on the clash, and drifting embers and leaves. The finale file chains the skeleton, the armor, the finished Susanoo, the flame bow, and the arrow. A shader burst and the contact block appear as that arrow clip ends. The block sits toward the top of the screen on a dark scrim, clear of the glow along the bottom of the impact frame.

Regenerate the scrubs from the source clips with:

```bash
CLIP_DIR=/path/to/clips node scripts/encode-scrub.mjs
```

## Easter eggs

These are interface jokes, not biography.

- Open the kunai index. The buttons 火遁, 天照, and 麒麟 fire the Katon, Amaterasu, and Kirin shaders. Typing `katon`, `amaterasu`, or `kirin` does the same.
- The Konami code (Up Up Down Down Left Right Left Right B A) toggles a Sharingan cursor. The 開眼 button in the eye chapter does the same.
- Triple-click the kunai index for Kirin.
- Five small leaf marks are hidden on the page. Finding all five shows a crest.

## Libraries

- Next.js, React, and Tailwind are MIT.
- Lenis is MIT.
- GSAP is used under its standard no-charge license: https://gsap.com/standard-license.
- Three.js and React Three Fiber are MIT.
- The Japanese display subset is Zen Old Mincho, SIL Open Font License. See `src/fonts/OFL.txt`.
