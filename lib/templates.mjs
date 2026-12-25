import { site, u, abs, categoryName } from '../site.config.mjs'
import { escapeHtml } from './markdown.mjs'
import { formatDate, monthDay, tagSlug } from './content.mjs'

const KATEX_CSS = 'https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/katex.min.css'

// Set the theme before first paint so a dark-mode reader never sees a white
// flash. Kept inline and tiny on purpose.
const THEME_BOOT = `(()=>{try{const t=localStorage.getItem("theme");
if(t==="light"||t==="dark")document.documentElement.dataset.theme=t}catch(e){}})()`

export function layout({ title, description, body, canonical, kind = 'page' }) {
  const pageTitle = title ? `${title} · ${site.title}` : site.title
  return `<!doctype html>
<html lang="${site.lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escapeHtml(pageTitle)}</title>
<meta name="description" content="${escapeHtml(description || site.description)}">
<meta name="author" content="${escapeHtml(site.author.name)}">
<link rel="canonical" href="${canonical || abs('/')}">
<meta property="og:type" content="${kind === 'post' ? 'article' : 'website'}">
<meta property="og:site_name" content="${escapeHtml(site.title)}">
<meta property="og:title" content="${escapeHtml(title || site.title)}">
<meta property="og:description" content="${escapeHtml(description || site.description)}">
<meta property="og:url" content="${canonical || abs('/')}">
<meta property="og:image" content="${abs('/portrait.jpg')}">
<meta name="twitter:card" content="summary">
<meta name="theme-color" content="#ffffff" media="(prefers-color-scheme: light)">
<meta name="theme-color" content="#111111" media="(prefers-color-scheme: dark)">
<link rel="alternate" type="application/rss+xml" title="${escapeHtml(site.title)}" href="${u('/feed.xml')}">
${body.includes('class="katex') ? `<link rel="stylesheet" href="${KATEX_CSS}">\n` : ''}<link rel="stylesheet" href="${u('/styles.css')}">
<link rel="icon" href="${u('/favicon.svg')}" type="image/svg+xml">
<script>${THEME_BOOT}</script>
</head>
<body>
<a class="skip" href="#main">Skip to content</a>
${kind === 'home' ? '' : header()}
<main id="main">
${body}
</main>
${kind === 'home' ? '' : footer()}
<script src="${u('/theme.js')}" defer></script>
</body>
</html>
`
}

/**
 * "Tonon" with the lights on, "Tonoff" with them off. Both halves are in the
 * markup; CSS shows one. The switch changes the name of the site, which is the
 * entire reason the switch is called what it is called.
 */
function siteName() {
  return escapeHtml(site.title)
    .replace('Tonon', 'Ton<span class="lights-on">on</span><span class="lights-off">off</span>')
}

/**
 * The Tonon / Tonoff switch. Tonon = lights on = light mode. The knob position
 * is driven by the effective theme, so it also reflects the system preference
 * before anyone has clicked anything.
 */
function tononSwitch() {
  return `<button class="tonon" type="button" title="Tonon: lights on. Tonoff: lights off."
    aria-label="Switch between light and dark">
    <span class="tonon-track" aria-hidden="true">
      <span class="tonon-knob"></span>
      <span class="tonon-word tonon-word-on">Tonon</span>
      <span class="tonon-word tonon-word-off">Tonoff</span>
    </span>
  </button>`
}

function siteLinks() {
  return [
    ['GitHub', `https://github.com/${site.author.github}`],
    ['LinkedIn', `https://www.linkedin.com/in/${site.author.linkedin}`],
    ['X', `https://x.com/${site.author.x}`],
    ['Email', `mailto:${site.author.email}`],
    ['RSS', u('/feed.xml')],
    ['About', u('/about/')],
  ].map(([label, href]) => `<a href="${href}">${label}</a>`).join('\n    ')
}

function header() {
  return `<header class="bar">
  <a href="${u('/')}">${siteName()}</a>
  ${tononSwitch()}
</header>`
}

function footer() {
  return `<footer class="foot">
  <p class="site-links">
    ${siteLinks()}
  </p>
</footer>`
}

// ---------------------------------------------------------------------------
// Post lists: the home page, the feed, and one page per category
// ---------------------------------------------------------------------------

/** Titles are "name: what it says". The name is the link, the rest is plain. */
function splitTitle(title) {
  const at = title.indexOf(': ')
  return at < 0 ? [title, ''] : [title.slice(0, at), title.slice(at + 2)]
}

function entryRow(post) {
  const [name, claim] = splitTitle(post.title)
  return `    <li class="entry" data-tags="${post.tags.map((t) => escapeHtml(t)).join(' ')}">
      <time datetime="${post.date}">${monthDay(post.date)}</time>
      <span><a href="${u(post.href)}">${escapeHtml(name)}</a>${claim ? `: ${escapeHtml(claim)}` : ''}</span>
    </li>`
}

function postsByYear(posts) {
  const byYear = new Map()
  for (const post of posts) {
    const year = post.date.slice(0, 4)
    if (!byYear.has(year)) byYear.set(year, [])
    byYear.get(year).push(post)
  }
  return [...byYear.entries()]
    .map(([year, list]) => `  <section class="year">
    <h2>${year}</h2>
    <ul class="entries">
${list.map(entryRow).join('\n')}
    </ul>
  </section>`)
    .join('\n') || '<p>Nothing here yet.</p>'
}

/**
 * The filters are real links to category pages, so the thing works with
 * JavaScript switched off; theme.js upgrades them to filter in place.
 */
function filterBar(filters) {
  const links = filters
    .map(({ slug, count }) => `<a class="filter-chip${count ? '' : ' filter-chip-empty'}" data-tag="${escapeHtml(slug)}" href="${u(`/tags/${tagSlug(slug)}/`)}">${escapeHtml(categoryName(slug))}</a>`)
  return `<p class="filters" role="group" aria-label="Filter the posts">Show
    ${[`<a class="filter-chip" data-tag="" href="${u('/feed/')}" aria-current="true">everything</a>`, ...links].join(',\n    ')}
    <span class="filter-count" data-filter-count aria-live="polite"></span>
  </p>`
}

export function homePage(posts, filters) {
  const body = `<div class="column">
<header class="intro">
  <div class="intro-text">
    <h1>${siteName()}</h1>
    <p>${site.author.bio}</p>
    <p class="site-links">
    ${siteLinks()}
    </p>
  </div>
  <div class="portrait">
    <img class="lights-on" src="${u('/portrait.jpg')}" width="920" height="920"
         alt="Lucas Tonon holding a small brown dog, both looking at the camera">
    <img class="lights-off" src="${u('/tonoff.jpg')}" width="920" height="920"
         alt="Lucas Tonon with his eyes closed, hugging the same dog">
    ${tononSwitch()}
  </div>
</header>
${filterBar(filters)}
<div data-filterable>
${postsByYear(posts)}
</div>
</div>`
  return layout({ body, kind: 'home', canonical: abs('/') })
}

export function listPage({ title, intro, posts, canonical, filters }) {
  const body = `<div class="column">
<header class="page-head">
  <h1>${escapeHtml(title)}</h1>
  <p>${intro}</p>
</header>
${filters ? filterBar(filters) : ''}
<div${filters ? ' data-filterable' : ''}>
${postsByYear(posts)}
</div>
</div>`
  return layout({ title, description: intro, body, canonical })
}

// ---------------------------------------------------------------------------
// Post
// ---------------------------------------------------------------------------

export function postPage(post, { prev, next, category }) {
  const [name, claim] = splitTitle(post.title)
  const toc = post.headings.filter((h) => h.depth === 2)
  const filed = category
    ? `, filed under <a href="${u(`/tags/${tagSlug(category)}/`)}">${escapeHtml(categoryName(category))}</a>`
    : ''

  const body = `<article class="column post">
  ${post.game ? gameLaunch() : ''}
  <header class="post-head">
    <h1>${escapeHtml(name)}${claim ? `<span class="claim">: ${escapeHtml(claim)}</span>` : ''}</h1>
    ${post.dek ? `<p class="post-dek">${post.dek}</p>` : ''}
    <p class="post-meta"><time datetime="${post.date}">${formatDate(post.date)}</time>. ${post.minutes} minute read${filed}.</p>
  </header>
  ${toc.length >= 3 ? `<nav class="toc" aria-label="Contents">
    <ol>${toc.map((h) => `<li><a href="#${h.id}">${h.text}</a></li>`).join('')}</ol>
  </nav>` : ''}
  <div class="post-body">
${post.html}
  </div>
  <footer class="post-foot">
    ${prev ? `<p>Newer: <a href="${u(prev.href)}">${escapeHtml(prev.title)}</a></p>` : ''}
    ${next ? `<p>Older: <a href="${u(next.href)}">${escapeHtml(next.title)}</a></p>` : ''}
    <details class="cite">
      <summary>Cite this post</summary>
      <pre><code>${escapeHtml(bibtex(post))}</code></pre>
    </details>
  </footer>
</article>
${comments()}`
  return layout({
    title: post.title,
    description: post.dek || post.excerpt,
    body,
    kind: 'post',
    canonical: abs(post.href),
  })
}

function gameLaunch() {
  const href = u('/games/white-rabbit/')
  return `<section class="game-launch" aria-label="Play After the White Rabbit">
    <a href="${href}" tabindex="-1" aria-hidden="true"><img src="${u('/images/white-rabbit-game.png')}" alt="" width="1280" height="720" fetchpriority="high"></a>
    <p><a class="game-start" href="${href}">Start playing</a> After the White Rabbit, a first-person puzzle adventure in 4 chapters.
    Works on desktop and phone, and saves in your browser. On a phone, hold it sideways: left thumb to walk, right thumb to look and interact.</p>
  </section>`
}

/**
 * The comment section. Only the empty shell is rendered here: theme.js injects
 * the giscus script once it knows which way the switch is pointing, so the
 * frame comes up in the right colours instead of flashing the wrong ones. That
 * also means nothing is requested from giscus.app until the script runs.
 */
function comments() {
  const c = site.comments
  if (!c?.enabled) return ''

  const config = {
    repo: c.repo,
    repoId: c.repoId,
    category: c.category,
    categoryId: c.categoryId,
    mapping: c.mapping,
    lang: c.lang,
    themeLight: abs('/giscus-light.css'),
    themeDark: abs('/giscus-dark.css'),
  }
  const attrs = Object.entries(config)
    .map(([k, v]) => ` data-${k.replace(/[A-Z]/g, (m) => `-${m.toLowerCase()}`)}="${escapeHtml(v)}"`)
    .join('')

  return `<section class="column comments" id="comments">
    <h2>Comments</h2>
    <p>Sign in with GitHub to comment. Threads live in this repository's
    <a href="https://github.com/${escapeHtml(c.repo)}/discussions">Discussions</a>.</p>
    <div class="giscus" data-giscus${attrs}>
      <noscript>Comments need JavaScript. You can also
      <a href="https://github.com/${escapeHtml(c.repo)}/discussions">read and post them on GitHub</a>.</noscript>
    </div>
  </section>`
}

function bibtex(post) {
  const key = `${site.author.github}${post.date.slice(0, 4)}${post.slug.split('-')[0]}`
  return `@misc{${key},
  author = {${site.author.name}},
  title  = {${post.title}},
  year   = {${post.date.slice(0, 4)}},
  note   = {${site.title}},
  url    = {${abs(post.href)}}
}`
}

// ---------------------------------------------------------------------------
// Plain pages, 404
// ---------------------------------------------------------------------------

export function prosePage({ title, html, canonical, description }) {
  const body = `<article class="column post">
  <header class="post-head">
    <h1>${escapeHtml(title)}</h1>
  </header>
  <div class="post-body">
${html}
  </div>
</article>`
  return layout({ title, description, body, canonical })
}

export function notFoundPage() {
  const body = `<div class="column page-head">
  <h1>This page is off</h1>
  <p>There is nothing at this address, and the switch in the corner won't bring it back.</p>
  <p><a href="${u('/')}">Go to the front page</a></p>
</div>`
  return layout({ title: 'Not found', body })
}
