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

The home page is a full-bleed scrub. Before the first scroll or touch, the desk clip ping-pongs through the coding range. That gesture then opens the portal already in the clip, with a ring under the chair, and the scrub takes over. Scroll position sets a target `currentTime`, and a requestAnimationFrame loop eases toward it. Each chapter is its own H.264 file, loaded when the scroll reaches it and with the next one preloaded after the midpoint, so the first view is only the intro. Desktop files in `public/video/d` are 1920×1080, CRF 18, except the finale at CRF 20 so it stays under GitHub's 100MB limit. A keyframe every six frames and no B-frames keeps seeks on the requested picture. Viewports at 800px and under use `public/video/m` at 1280×720, CRF 23. Clips are muted and `playsinline`. The host has to answer range requests with 206, or the scrub stays on the first frame. `prefers-reduced-motion: reduce` shows the stills in `public/still` and does not scrub, loop, or start WebGL.

Headings and cards take a short frost, ember, leaf, or lightning treatment on hover, tap, or when their section arrives. A Three.js layer sits over the picture: Katon fire in the fire chapter, Amaterasu on the eye chapter, Chidori lightning on the clash, and drifting embers and leaves. The finale file chains the skeleton, the armor, the finished Susanoo, the flame bow, and the arrow. When that arrow hits, black flames with crimson edges fill the viewport and burn away. The contact block then fades in on a dark scrim and stays clickable. Scrolling back runs the fire in reverse. Keys 1–3 cast the existing fire, Amaterasu, and lightning. The kunai cursor is hidden on touch. Reduced motion fades the contact in with no flame.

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
