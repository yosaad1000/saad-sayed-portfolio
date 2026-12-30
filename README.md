# Saad Sayed — portfolio

Personal site for Saad Sayed, AI engineer and R&D engineer at Qbits Labs. The site is an interactive handwritten notebook: a closed book opens, an ink pen writes each page, and the last page tears out as a letter.

All public copy lives in [`src/data/site.ts`](src/data/site.ts). Edit that file to change projects, experience, skills, and links. The phone number from the resume is intentionally omitted.

## Develop

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Letter delivery

The contact page posts to `POST /api/letter`. Set `RESEND_API_KEY` in the environment to send mail through Resend to `yosaad1000@gmail.com`. If the key is missing, the route returns 503 and the page shows a mailto fallback.

```bash
RESEND_API_KEY=your_key npm run dev
```

Never commit the key.

## Build

```bash
npm run build
npm start
```

This app needs a Node server because the letter route is a Next.js Route Handler.

## Tests

```bash
npm test
npx playwright install chromium
npm run test:e2e
```

## Motion

The pen draws EMS single-stroke paths (Allure for titles, Nixish for body). `prefers-reduced-motion: reduce` shows finished ink and uses simple page changes.

EMS Allure and EMS Nixish are SIL Open Font License 1.1, created by Sheldon B. Michaels with SVG conversion by Windell H. Oskay.

## Libraries

- Next.js, React, and Tailwind are MIT.
- Handwriting outlines come from EMS Allure and EMS Nixish (OFL).
