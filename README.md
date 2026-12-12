# Astro Narrow

A multi-color scheme Astro theme migrated from Hugo Narrow while retaining the overall Narrow design.

[English](README.md) · [简体中文](README.zh-CN.md) · [Hugo Narrow](https://github.com/tom2almighty/hugo-narrow)

## Features

- Multiple color palettes
- Table of contents
- Search
- Newsletter sign-up
- Math and diagrams
- Multiple gallery layouts

## Quick Start

```sh
pnpm install
pnpm dev
pnpm build
```

## Main Config Files

| File                    | Purpose                                        | Common options                                                                 |
| ----------------------- | ---------------------------------------------- | ------------------------------------------------------------------------------ |
| `src/config/site.ts`    | Site, author, and global features              | `contentWidth`, `nav`, `footerNav`, `comments`, `analytics`, `gallery`, `post` |
| `src/config/content.ts` | Lists and home sections for Posts and Projects | `cardStyle`, `listLayout`, `gridColumns`, `home.enabled`, `home.limit`         |
| `src/config/strings.ts` | All interface text                             | `ui`, `HTML_LANG`, `DATE_LOCALE`                                               |
| `src/config/paths.ts`   | Base-path-aware internal links                 | `withBase()`                                                                   |
| `src/config/theme.ts`   | Palettes available in the Dock                 | `themes`                                                                       |
| `src/content.config.ts` | Available frontmatter fields                   | Update when adding or changing content fields                                  |

`cardStyle` accepts `article`, `showcase`, or `compact`; `listLayout` accepts `stack` or `grid`; `gridColumns` accepts `1`, `2`, or `3`.

The site is German-only. Interface text lives in `src/config/strings.ts`; build internal paths with `withBase()` from `src/config/paths.ts` so they survive a deployment under a sub-path.

Navigation supports `posts`, `series`, `projects`, and `archives`:

```ts
nav: ["posts", "series", "projects", "archives"],
footerNav: ["archives"],
```

A custom item requires localized labels, a URL, and a Lucide icon:

```ts
{
  label: "Doku",
  href: "https://example.com/docs/",
  icon: "lucide:book-open",
}
```

## Post Layout

A post is either a single Markdown file or a folder with an `index.md`. Use the
folder form when the post has its own images — the folder name becomes the slug:

```text
src/content/posts/
├── kurze-notiz.md                 → /posts/kurze-notiz/
└── mein-beitrag/                  → /posts/mein-beitrag/
    ├── index.md
    ├── bild.png
    └── cover.jpg
```

Reference co-located images relatively, in the body and in `cover`. Astro
processes them at build time — optimized, converted and content-hashed. `cover`
accepts either a local file like this or a full remote URL.

Image processing needs `sharp`, which is a dependency; without it Astro emits
`<img>` tags pointing at variants it never generated.

`_index.md` works exactly like `index.md` — that is the name Obsidian's *Folder
Notes* plugin gives a folder note. Either spelling resolves to the same URL; the
leading underscore never reaches the slug.

## Drafts

Two signals decide whether an entry is published, and **frontmatter wins**:

| Frontmatter | Path | Result |
| --- | --- | --- |
| `draft: true` | anything | draft |
| `draft: false` | anything | published |
| *absent* | `_mein-beitrag/index.md` | draft |
| *absent* | `mein-beitrag/index.md` | published |

The path rule is how Obsidian marks a draft here. The *astro-composer* plugin
creates every new post as `_mein-beitrag/` and publishes it by renaming the
folder to drop the underscore; it never writes a `draft` key at all. Its own
help text says the prefix "hides them from Astro", which is true of `src/pages`
but not of content collections — their loader picks the file up regardless — so
the rule lives in `isDraft()` (`src/lib/content/entries.ts`).

`draft` is therefore **optional in the schema, not defaulted**: an entry that
says nothing has to fall through to its filename, which a `.default(false)`
would quietly prevent.

`_index` is exempt from the path rule — that is the folder-note filename, not a
draft marker, so `mein-beitrag/_index.md` is published. Leading underscores are
also stripped from slugs, so a post force-published with `draft: false` still
lives at `/posts/mein-beitrag/` and renaming the folder later does not move it.

Drafts are excluded from listings, the archive, search, the sitemap, the RSS
feed, taxonomy counts and the newsletter. Because they never reach the feed,
they never produce an email either.

### The Obsidian CMS view

`src/content/_bases/Home.base` drives the *bases-cms* dashboard in Obsidian. Its
`Status` formula reimplements the table above, so what the dashboard shows is
what the build does, and its `Slug` formula reports the real public path.

The draft badge reads and writes the `draft` **property**. It used to be set to
filename-prefix mode, which asks whether the file name starts with `_` — every
folder post is called `_index.md`, so all of them were labelled *Draft*, and the
badge's toggle renamed that file, which the site ignores by design. Two
consequences of the property-based setup:

- The badge only appears on entries that already have a `draft` key, which is
  why every published entry now carries an explicit `draft: false`.
- A post created in Obsidian has no `draft` key. Its status still displays
  correctly, via the `Status` formula and the folder name, but there is no badge
  to click until the key exists — publish it by renaming the folder, the way
  *astro-composer* intends, or add `draft: false` by hand.

The two mechanisms cannot both drive new posts: pre-filling `draft: true` in the
new-note template would give every post a clickable badge, but then dropping the
underscore would no longer publish anything, because frontmatter wins. The
plugin templates are left alone so the rename workflow keeps working.

## Reading Time

A post's header shows an estimated reading time beside the publication date,
from `readingMinutes()` in `src/lib/content/entries.ts`. It counts the words of
the raw Markdown body at 200 words per minute, rounded and never below one,
after dropping what nobody reads word by word: fenced and inline code, the URLs
behind links and images, HTML tags, and the punctuation of headings, lists and
tables.

## Content Taxonomy

Posts use `categories` and `tags`, both as string arrays:

```yaml
---
title: Writing with Astro Narrow
pubDate: 2026-07-10
categories: [Guides]
tags: [Astro, Markdown]
---
```

- `categories`: broad content groups such as `Guides` or `Essays`.
- `tags`: topics or technologies covered by the post; multiple values are allowed.
- Projects only use `tags`.
- Pages do not use `categories` or `tags`.

Archives filter URLs can be shared directly:

```text
/archives/?category=Guides
/archives/?tag=Astro
/archives/?category=Guides&tag=Astro
```

## Ordered Series

Create a Markdown file under `src/content/series/`. Its filename becomes the Series URL slug, and its Markdown body can provide an introduction.

```yaml
---
title: Astro Narrow Practical Guide
description: From content authoring to deployment.
draft: false
chapters:
  - authoring-content-collections
  - configure-series
  - deploy-github-pages
---
Follow the chapters in order to move from writing content to deploying the site.
```

| Option        | Required | Purpose                                        |
| ------------- | -------- | ---------------------------------------------- |
| `title`       | Yes      | Series title                                   |
| `description` | No       | Summary shown on index and detail pages        |
| `chapters`    | Yes      | Post slugs in reading order; at least one      |
| `draft`       | No       | Set to `true` to hide the public Series        |

**The file must be directly under `src/content/series/`.** That is the only path
the collection globs — a series stored anywhere else, `src/content/projects/`
included, is never loaded and never appears, with no error to say so.

A chapter is a post's slug: the folder name for a folder post, the filename
otherwise. Leading underscores and a trailing `/index` or `/_index` are stripped
before the reference is resolved, so `_mein-beitrag`, `mein-beitrag/_index` and
`mein-beitrag` all name the same post and the list survives Obsidian renaming
files underneath it.

Chapters must be published — a public series that references a draft fails the
build rather than linking to a missing page — and a post can belong to only one
public series. Reorder the `chapters` array without changing post URLs.

`/series/` lists all Series, and `/series/<slug>/` shows the introduction and chapter list. Remove `"series"` from `siteConfig.nav` when a primary navigation entry is not needed.

## Newsletter

An inline sign-up card appears at the end of each post and below the home page
sections. Its text is localized like the rest of the UI, so it follows whichever
language the reader selected.

Sign-ups go to [Buttondown](https://buttondown.com), which owns the subscriber
list, the double opt-in mail, unsubscribes, deliverability and bounce handling —
the site never stores an address itself.

Buttondown's free plan has no RSS-to-email, but it does include the API, so two
small Netlify functions stand in for it:

| File | Role |
| --- | --- |
| `netlify/functions/newsletter-subscribe.mts` | relays sign-ups; served at `/api/newsletter` |
| `netlify/functions/newsletter-rss.mts` | hourly: turns new posts into emails |

The Astro build stays fully static — these are plain Netlify functions, not an
adapter, so nothing about the site output changes.

### Setup

Create a key at Buttondown → Settings → Programming → API, then set it in
Netlify → Site configuration → Environment variables:

```sh
BUTTONDOWN_API_KEY=...
```

**While the key is unset the card is hidden**, so a form that subscribes nobody
is never shown. Display options live in `siteConfig.newsletter`.

### How new posts become emails

The scheduled function reads `/rss.xml`, and for each post without an email yet
creates one in Buttondown. Buttondown is itself the record of what has been
sent — every email carries the post URL as its `canonical_url` — so there is no
second store to keep in sync and re-running is harmless.

Two safeguards: posts older than 14 days are never mailed, so a first run cannot
blast the archive, and emails are created as **drafts** by default for you to
review and send.

Automatic sending is controlled by Netlify environment variables, not
`site.ts` — the scheduled function reads them at run time, so the behaviour can
be changed without a redeploy. Switch it on only once you have confirmed a send
actually goes out on your plan; creating drafts via the API is confirmed to work
on the free plan, sending may be gated:

```sh
NEWSLETTER_AUTO_SEND=true
NEWSLETTER_AUTO_SEND_DELAY_MINUTES=60   # cancellation window
```

Auto-sent emails are *scheduled* that many minutes ahead rather than sent
instantly, leaving time to cancel a mistake in the Buttondown dashboard. Set the
delay to `0` to skip the window and queue the send immediately.

Two details of Buttondown's API this depends on:

- An email created without a `status` is a draft. Scheduling needs `status:
  "scheduled"` **and** `publish_date` together — a `publish_date` on its own is
  ignored and the email stays a draft.
- `status: "about_to_send"` (what a delay of `0` produces) is refused once per
  API key until confirmed with `X-Buttondown-Live-Dangerously: true`, which the
  function sends for you.

Turning auto-send on also releases drafts the function created on earlier runs,
as long as the post is still within the 14-day window. Only drafts carrying a
`canonical_url` are touched, so an email you wrote by hand is never sent.


## Callouts

Obsidian callouts render as written, so a post looks the same in the vault and
on the site:

```md
> [!tip] Ein eigener Titel
> Der Text der Box.
```

- **Types are case-insensitive** and cover Obsidian's full set: `note`, `info`,
  `todo`, `abstract`/`summary`/`tldr`, `tip`/`hint`,
  `success`/`check`/`done`, `important`, `example`, `question`/`help`/`faq`,
  `warning`/`attention`, `caution`, `failure`/`fail`/`missing`,
  `danger`/`error`, `bug`, `quote`/`cite`. An unrecognised type stays an
  ordinary blockquote.
- **The rest of the first line is the title**, inline markup included. Omit it
  and the type's default German title is used.
- **A trailing `+` or `-` makes the box foldable** — `[!tip]+` starts open,
  `[!tip]-` starts collapsed. Both render as `<details>`.
- **Line breaks inside a callout are kept.** Markdown normally folds the lines
  of a block into one run-on paragraph; a callout is usually written as short
  lines that are meant to stay short, so each `\n` becomes a `<br>`. This
  applies inside callouts only — ordinary paragraphs still wrap normally — and
  code blocks keep their own whitespace rules.
- **Callouts nest.** `> > [!tip]` inside another callout renders as a callout.

Colours reuse the five `--color-note|tip|important|warning|caution` tokens
rather than adding one per type, so a new theme needs no extra work. `quote`
takes `--color-primary`, the accent an ordinary blockquote already uses, so a
quotation looks the same written as `>` or as `> [!quote]`.

Icons are lucide, attached in CSS as a mask keyed off `data-callout`, so they
cost no markup and inherit the alert colour.
`src/lib/markdown/rehype-alerts.mjs` holds the type-to-colour-and-icon mapping.

Two CSS rules exist only to stop other styles from swallowing a callout, and
both fail silently if removed: the typography plugin's quotation-mark reset
targets `blockquote p:first-of-type::before`, which is the callout title, and
would erase its icon; and the standalone `<details>` accordion styling would
draw its own card inside a foldable callout.

One deviation from Obsidian: `caution` keeps GitHub's red instead of becoming an
alias of the amber `warning`, because `--color-caution` is a red token.

## Highlights

Obsidian's `==Hervorhebung==` renders as `<mark>`:

```md
> [!note]
> Der ==entscheidende Satz== steht hier.
```

Markdown has no highlight syntax, so this is a plugin
(`src/lib/markdown/remark-highlight.mjs`). It works everywhere, not only in
callouts — a syntax that applies in one block and not the next is worse than
one that does not exist. Notes:

- **Pairing crosses other inline markup**, so `==Text mit **Fettdruck** darin==`
  is one highlight rather than two stray delimiters around a bold word.
- **An unmatched `==` stays literal**, as does `====`.
- **Code is untouched.** The plugin runs on the parsed tree, and inline code and
  fenced blocks are their own node types carrying a value rather than children,
  so `` `==x==` `` never becomes a highlight.

The colour is `--color-warning` heavily diluted — the only warm accent every
theme defines — which reads as a marker pen in both colour schemes without
needing a token of its own.

## Markdown Tabs

Tabs use `remark-directive` syntax. The outer container uses four colons because it contains nested directives.

````md
::::tabs
:::tab{title="site.ts"}

```ts
export const siteConfig = {
  // Default page width; visitors can override it from Dock display settings.
  contentWidth: "56rem",
};
```

:::

:::tab{title="content.ts"}

```ts
export const contentTypes = {
  posts: { listLayout: "stack" },
};
```

:::
::::
````

## GitHub Pages

The example workflow is in `.github/workflows/deploy.yml`. Before the first deployment, open repository **Settings > Pages** and set **Build and deployment > Source** to **GitHub Actions**. Without this setting, `actions/deploy-pages` can fail with `HttpError: Not Found`.

The workflow sets `ASTRO_SITE` and `ASTRO_BASE` automatically for both user pages and project pages.

The newsletter needs no server, so GitHub Pages deployments include a fully working sign-up card too.

## License

This project is licensed under the [GNU General Public License Version 3](LICENSE).
# blog
# blog
# blog
