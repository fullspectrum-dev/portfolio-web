# Sanjay.Dev.ai

The website of Sanjay.Dev.ai. It is made with Next.js and exports as plain files. There is no server, no database and no login.

## Run it on your computer

You need [Node.js](https://nodejs.org) 22.18 or newer.

```bash
npm install
npm run dev
```

Open http://localhost:3000. The page updates when you save a file.

## Change the words

All words are in the `content` folder. You do not need to touch the design.

| File | What is in it |
| --- | --- |
| `content/site.ts` | Site address, WhatsApp number, email, booking link, social links |
| `content/home.ts` | The home page and the 404 page |
| `content/services.ts` | The three service groups and their prices |
| `content/projects.ts` | Your projects |
| `content/labels.ts` | Small words in menus and buttons |
| `content/messages.ts` | The ready messages that open in WhatsApp |

If `email`, `bookingUrl` or `social` is empty, the site hides it. With no `bookingUrl`, "Book a call" opens WhatsApp.

## Before you go live

1. In `content/site.ts`, change `url` from `https://example.com` to your real address, with no slash at the end. Search engines and shared links need it.
2. In `content/site.ts`, check the WhatsApp number. Send a test message from the site.
3. In `content/projects.ts`, check that the problem and the result of each project are true.
4. In `content/services.ts`, replace each `[YOUR PRICE]`.

To find what is left, search the `content` folder for `[`.

## Add a project

Copy a project in `content/projects.ts` and change its words. `slug` is the end of its address, for example `femxo` gives `/work/femxo`.

- Put a picture in `public/work` and write its path in `image`, for example `/work/shop.jpg`. The best size is 4 wide by 5 high. With no picture, the site shows the project's kolam.
- `soon: true` shows only the name, with no link and no page.

## Pictures for shared links

These are the pictures people see when they share a link. If you change the headline, the services heading or the projects heading, make them again. You need Google Chrome and the internet.

```bash
node scripts/make-share-images.mjs
```

## Build it

```bash
npm run lint
npm run build
```

The finished site is in the `out` folder. To look at it first:

```bash
npx serve out
```

## Put it online

The `out` folder is the whole site. Any host for static files works.

- **Netlify:** open https://app.netlify.com/drop and drop the `out` folder on the page.
- **Cloudflare Pages:** create a project, choose direct upload, and upload the `out` folder.
- **Vercel or a Git host:** connect the repository. The build command is `npm run build` and the output folder is `out`.
- **Your own server:** copy everything inside `out` to the web folder. Set `404.html` as the error page, and let `/services` open `services.html`.

After each change, build again and upload the new `out` folder. If you connected a repository, a push does this for you.

## How it is made

- `app`: the pages, the sitemap, `robots.txt` and `llms.txt`
- `components`: the parts of the pages
- `lib/kolam.ts`: draws a kolam from any text
- `lib/contact.ts`: sends the form. Today it opens WhatsApp. To use a real backend later, change `sendEnquiry()` in this file.
- `public/brand`: the logo files
