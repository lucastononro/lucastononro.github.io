// Everything about "who this blog is" lives here. Nothing else should
// hardcode a name, a URL, or a path.

export const site = {
  title: 'Tonon Journal',
  description:
    'Lucas Tonon builds tools for coding agents and writes down what ' +
    'happened. Skills, experiments, and the occasional evening lost to a ' +
    'shell script.',

  author: {
    name: 'Lucas Tonon',
    // The paragraph at the top of the home page. HTML is allowed.
    bio:
      'I build tools for coding agents and write down how they work. ' +
      "I'm an AI engineer, currently a researcher in LLMs at " +
      '<a href="https://vetto.ai">Vetto.ai</a>. I enjoy math and pizza.',
    email: 'tonon@vetto.ai',
    github: 'lucastononro',
    linkedin: 'lucastononro',
    x: 'ltononro',
  },

  // Where the site lives. `base` is the path prefix — empty for a user site
  // or a custom domain. Every internal link, the feed and the sitemap follow
  // from these two fields.
  origin: 'https://lucastononro.github.io',
  base: '',

  lang: 'en',

  /**
   * Categories are tags. Every post carries exactly one. These are the only
   * ones — the filter shows all of them in this order, including empty ones,
   * so a category can exist before it has anything in it.
   */
  categories: ['skill', 'agents', 'talks', 'research'],

  /** What a category is called on the page, when that isn't its slug. */
  categoryNames: { skill: 'skills' },

  /**
   * Comments, by way of giscus. Every thread is a GitHub Discussion in this
   * same repository, so there is no database, no moderation queue and nothing
   * to keep running — deleting a comment is deleting a Discussion reply.
   * Readers need a GitHub account; that is the whole price of admission.
   *
   * `enabled: false` takes the box off every post without touching a template.
   */
  comments: {
    enabled: true,
    repo: 'lucastononro/lucastononro.github.io',
    repoId: 'R_kgDOTqPBOQ',
    // An Announcement-type category: only I can open a thread, which is
    // exactly what a comment section is.
    category: 'Announcements',
    categoryId: 'DIC_kwDOTqPBOc4DC0_h',
    // One discussion per post path, created lazily by the first commenter.
    mapping: 'pathname',
    lang: 'en',
  },
}

/** Join a site-relative path onto the base path. */
export function u(path = '/') {
  const p = path.startsWith('/') ? path : `/${path}`
  return `${site.base}${p}`.replace(/\/{2,}/g, '/')
}

/** Absolute URL, for feeds, canonical tags, and social cards. */
export function abs(path = '/') {
  return `${site.origin}${u(path)}`
}

/** The reader-facing name of a category. */
export function categoryName(slug) {
  return site.categoryNames[slug] || slug
}

/** Every declared category with its post count, empty ones included. */
export function categoryCounts(tagMap) {
  return site.categories.map((slug) => ({ slug, count: (tagMap.get(slug) || []).length }))
}
