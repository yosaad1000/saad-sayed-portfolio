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

The home page scrubs real video, and the frame itself pans, zooms, splits, and masks with the chapter. On the realm run the picture is a soft window that travels from the left of the viewport to the right. Scroll position sets a target `currentTime`, and a requestAnimationFrame loop eases toward that time. Each chapter is one H.264 file in `public/video/d` at 1920×1080, with a keyframe every six frames and no B-frames, so a seek lands on the requested picture without an all-intra file. Desktop chapters are CRF 18, except the finale, which is CRF 20 so the file stays under GitHub's 100MB limit. Viewports at 800px and under use `public/video/m` at 1280×720, CRF 23. The masters are upscaled with realesr-animevideov3 before that encode. Clips are muted and `playsinline`. The host has to answer range requests with 206, or the scrub stays on the first frame. `prefers-reduced-motion: reduce` shows the stills in `public/still` and does not scrub or start WebGL. The contact block stays hidden until the finale arrow hits, except when motion is reduced or JavaScript has not run.

A Three.js layer sits over the picture and follows the scroll. Katon (domain-warped fire, smoke, embers) plays in the fire chapter, frost and ice spikes in the ice chapter, swaying leaves in the forest, inky Amaterasu on the eye, and branching lightning on the clash. The shaders lean toward the cursor, brighten with scroll speed, and throw sparks on a click. The finale file chains the skeleton, the armor, the finished Susanoo, the flame bow, and the arrow. When that arrow hits, slow black flames with crimson edges fill the viewport, flash, shake, and burn away. The contact block then fades in on a dark scrim and stays clickable. Scrolling back runs the fire in reverse. Phones drop the heat-distortion pass, the ice spikes, and most of the particles. Reduced motion skips the fire and fades the contact in.

Regenerate the scrubs from the 1440p mezzanines with:

```bash
MEZZ_DIR=/path/to/mezz node scripts/encode-scrub.mjs
```

## Easter eggs

These are interface jokes, not biography.

- Open the kunai index. The buttons 火遁, 天照, and 麒麟 fire Katon, Amaterasu, and Kirin. Typing `katon`, `mokuton`, `hyoton`, `amaterasu`, or `kirin` does the same.
- Keys 1 to 5 cast the hidden arena: fire, wood, ice, Amaterasu, and Kirin, on the page itself.
- The Konami code (Up Up Down Down Left Right Left Right B A) toggles a Sharingan cursor. The 開眼 button in the eye chapter does the same.
- Triple-click the kunai index for Kirin.
- Five small leaf marks are hidden on the page. Finding all five shows a crest.

## Libraries

- Next.js, React, and Tailwind are MIT.
- Lenis is MIT.
- GSAP is used under its standard no-charge license: https://gsap.com/standard-license.
- Three.js and React Three Fiber are MIT.
- The Japanese display subset is Zen Old Mincho, SIL Open Font License. See `src/fonts/OFL.txt`.
