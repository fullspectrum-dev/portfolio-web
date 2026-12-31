# Sanjay.Dev.ai

My one-page portfolio, built with Next.js and exported as plain files. There is no server, no database and no login.

## Run it

You need [Node.js](https://nodejs.org) 22.18 or newer.

```bash
npm install
npm run dev
```

Open http://localhost:3217. The page updates when you save a file.

## Commands

| Command | What it does |
| --- | --- |
| `npm run build` | Builds the site into `out/` |
| `npm run lint` | Checks the code style |
| `npm run typecheck` | Checks the types |
| `npm run images` | Makes the images again |
| `npm run shoot` | Takes screenshots of the running site and reports errors (needs Chrome or Edge) |
| `node scripts/make-standards.mjs` | Draws the system diagrams of the Standards cards again |

## Where things are

| Folder | What is in it |
| --- | --- |
| `content/site.ts` | The words and facts on the page, and the contact links |
| `components/sections/` | One folder for each part of the page |
| `components/theme/` | The light and dark toggle |
| `lib/` | Canvas drawings and helpers |
| `public/` | Logo and images |

## Light and dark mode

The first visit shows the designed mix of dark, light and orange sections. The icon in the header switches the page to light or dark, and the choice is saved. The "How I work" section stays orange.
