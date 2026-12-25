# Tonon Journal

My blog. A hand-rolled static site — markdown in, HTML out. No framework, no
client-side rendering, no build step beyond `node build.mjs`.

**Live:** https://lucastononro.github.io

## Quick start

```bash
npm install
npm run dev      # http://localhost:4321 — rebuilds on save
npm run build    # writes dist/
```

## Writing a post

Drop a file in `posts/` named `YYYY-MM-DD-some-slug.md`. The date and slug come
from the filename; frontmatter can override either.

```markdown
---
title: "notify: teaching the agent to shout down the hallway"
dek: One-sentence standfirst, shown in the feed and in the RSS feed.
date: 2026-05-27
tags: [skill, claude-code, mcp]
draft: false
---

Body starts here.
```

Set `draft: true` to keep a post out of the build.

### Categories are tags

Everything is a post and each one carries exactly one category tag. The whole
list lives in `site.config.mjs`:

```js
categories: ['skill', 'agents', 'talks', 'research']
```

The filter above the post list shows all of them in that order, **including
empty ones** (greyed out), so a category can exist before it has anything in it.
Every category gets a page at `/tags/<tag>/` either way. `categoryNames` in the
same file sets the name readers see, when it isn't the tag itself. The filters
are real links, so filtering works with JavaScript off; with it on they filter the
list in place and put the tag in the URL hash.

### What the markdown supports

| You write | You get |
| --- | --- |
| ` ```python ` | Shiki highlighting, applied at build time, dual-themed |
| `$x^2$` / `$$…$$` | KaTeX, rendered at build time — no client-side math JS |
| `[^note]` + `[^note]: text` | A margin note, floated into the right gutter on wide screens and collapsible inline on narrow ones |
| `![caption](img.png)` alone in a paragraph | A `<figure>` with the alt text as its caption |
| `[caption](youtube url)` alone in a paragraph | A click-to-load video: thumbnail facade now, `youtube-nocookie` iframe once you press play. `?t=490s` is preserved as a start time |
| `[caption](spotify episode url)` alone in a paragraph | A click-to-load Spotify player, same contract |
| `[caption](/video/thing.mp4)` alone in a paragraph | A self-hosted `<video>`, using `/video/thing.jpg` as its poster |
| `@diagram(name) Caption` on its own line | Inlines `static/diagrams/name.svg` so the drawing can use `.dg-stroke` / `.dg-accent` / `.dg-text` and follow the theme |
| `/feed.xml` | Root-relative links get the site's base path applied automatically |
| `## Heading` | A heading with a permalink that shows on hover |

Three or more `##` headings in a post generate a table of contents.

## Layout

```
site.config.mjs         title, author, bio, base path, categories — the only place these live
build.mjs               the whole build: posts + pages -> dist/
serve.mjs               dev server, rebuilds on change
lib/markdown.mjs        marked + KaTeX + Shiki + sidenotes
lib/content.mjs         frontmatter, slugs, dates, tags, sections, reading time
lib/templates.mjs       every page shape
lib/feed.mjs            RSS, sitemap, robots.txt
posts/                  YYYY-MM-DD-slug.md
pages/                  standalone pages (about.md -> /about/)
static/                 copied verbatim: css, js, portrait.jpg + tonoff.jpg, images/, video/, diagrams/
```

Generated on every build: the home page, one page per post, `/feed/`, `/tags/`
plus a page per tag, `404.html`, `feed.xml`, `sitemap.xml`, `robots.txt`, and
`.nojekyll`.

## Deploying

`.github/workflows/pages.yml` builds on every push to `main` and publishes
`dist/` to GitHub Pages. The only one-time setup is **Settings → Pages → Source
→ GitHub Actions**.

Moving to a custom domain: set `origin` (and `base`, if it lives under a path)
in `site.config.mjs`. Every internal link, the feed, and the sitemap follow from
those two fields — nothing else hardcodes a URL.

## Design notes

A plain page. One column, set in Verdana because every reader already has it, so
no font is downloaded except KaTeX's on posts with math. Links are blue and turn
purple once visited, which on the front page shows what you have already read.
Post titles are written `name: what it says`; the lists link the name and leave
the rest as text.

Colours live at the top of `static/styles.css` as `light-dark()` pairs. The Muon
figures are the exception: their captions say "orange" and "blue", so
`static/muon-animations.css` fixes those two and they don't follow the accent.
The comment box is an iframe and has its own copy of the palette in
`lib/giscus-theme.mjs`; change both together.

The light/dark control is the **Tonon/Tonoff** switch: Tonon means the lights
are on. It reflects the OS preference until you flick it, then remembers. It
also renames the site (Tonon to Tonoff) and swaps the portrait for the
lights-off one. All of that is CSS: both halves are in the markup as
`.lights-on` and `.lights-off`, and the theme decides which is displayed. On the
front page it sits under the photo, everywhere else in the top corner.

`static/theme.js` runs the switch, filters the post list, loads videos and the
comment box when asked, and makes margin notes work from the keyboard.

## Playable projects

After the White Rabbit lives in `games/white-rabbit/`. Install its dependencies with `npm ci --prefix games/white-rabbit` after installing the site's dependencies. The normal site build includes the Vite game at `/games/white-rabbit/`. Its post appears at `/after-the-white-rabbit/`, in the home feed, RSS and agents category.

Run `npm test --prefix games/white-rabbit` for the game rules and touch controls, and `node --test tests/site-game.test.mjs` after a site build for publishing checks. Pull requests run both before deployment. Blender is only needed when regenerating models; the checked-in GLB files are sufficient to play or publish.
