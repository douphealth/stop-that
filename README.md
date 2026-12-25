# STOP THAT! — Make the noise stop

A fast, interactive guide with **83 source-backed fixes** for unwanted notifications, pop-ups, autoplay, privacy prompts and AI features across **19 apps** (iPhone, Android, Windows, Chrome, YouTube, WhatsApp, Slack, Discord and more).

## Features
- Instant search that ranks results by app, title and keywords (no AI guessing)
- Filters by type, device and app, plus starred fixes saved in your browser
- Step-by-step checklist with a progress bar on every fix
- Honest labels: **Can disable**, **Can reduce**, **No confirmed switch**
- Every fix links to official vendor documentation, with its review date

## Edit the content
- `src/data/fixes.json`: the fixes, one entry per device. The steps live only here. The entry keys are also what people have saved in their browser, so never rename one.
- `src/data/guides.json`: the text of the fix pages. One page joins the device versions of a fix; `variants` names the entries and gives each an anchor. Every fact needs a source with its reading date.
- `src/data/app-pages.json`: the overviews for iPhone, Android and YouTube.
- `src/data/guide-index.json`: made from the two files above with `node scripts/guide-index.mjs`. Old one-device addresses redirect by this list.

The tests fail if an entry has no page, a link leads nowhere, or the index is out of step.

Ads: `src/lib/ad-entry.ts` names the pages that may load the ad script.

## Run locally
```bash
bun install
bun run dev
bunx vitest run
```

Built with TanStack Start, React 19 and Tailwind CSS v4.
