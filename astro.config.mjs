// @ts-check
import { defineConfig } from 'astro/config';

import icon from 'astro-icon';

import expressiveCode from 'astro-expressive-code';
import ecConfig from './ec.config.mjs';
import tailwindcss from '@tailwindcss/vite';
import { unified } from '@astrojs/markdown-remark';
import remarkDirective from 'remark-directive';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import { remarkTabs } from './src/lib/markdown/remark-tabs.mjs';
import { remarkHighlight } from './src/lib/markdown/remark-highlight.mjs';
import { rehypeHeadingAnchors } from './src/lib/markdown/rehype-heading-anchors.mjs';
import { rehypeAlerts } from './src/lib/markdown/rehype-alerts.mjs';
import { rehypeImageGroups } from './src/lib/markdown/rehype-image-groups.mjs';
import { rehypeMermaid } from './src/lib/markdown/rehype-mermaid.mjs';

// `URL` is set by Netlify to the site's main address (custom domain when one is
// configured, otherwise the netlify.app subdomain), so production builds get
// absolute RSS and sitemap URLs without any extra configuration. ASTRO_SITE
// still wins when set explicitly, which is what the GitHub Pages workflow does.
const site =
    process.env.ASTRO_SITE ||
    'https://blog.maximilianheinrich.com';

const base = process.env.ASTRO_BASE || '/';

// Without an origin, RSS and sitemap fall back to the build-time request origin
// and bake in `http://localhost:4321`. That is harmless locally but would send
// newsletter subscribers links to localhost, so make it loud in CI.
if (!site && process.env.CI) {
  console.warn(
    '[astro-narrow] Neither ASTRO_SITE nor URL is set — RSS and sitemap links will point at localhost.'
  );
}

// https://astro.build/config
export default defineConfig({
  ...(site ? { site } : {}),
  ...(base ? { base } : {}),
  integrations: [icon(), expressiveCode(ecConfig)],
  markdown: {
    processor: unified({
      remarkPlugins: [remarkMath, remarkDirective, remarkTabs, remarkHighlight],
      rehypePlugins: [rehypeKatex, rehypeHeadingAnchors, rehypeAlerts, rehypeImageGroups, rehypeMermaid]
    })
  },
  vite: {
    server: {
      watch: {
        ignored: ['**/.obsidian/**', '**/_bases/**', '**/bases/**', '**/_home/**', '**/home/**', '**/_base/**', '**/base/**']
      }
    },
    assetsInclude: ['**/*.base', '**/.obsidian/**', '**/_bases/**'],
    plugins: [tailwindcss()]
  }
});
