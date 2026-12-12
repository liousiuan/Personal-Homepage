import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import mdx from '@astrojs/mdx';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';

const base = process.env.GITHUB_PAGES_BASE || '/';

function prefixContentUrls() {
  const prefix = base.replace(/\/$/, '');
  function visit(node) {
    for (const key of ['href', 'src']) {
      const value = node.properties?.[key];
      if (typeof value === 'string' && /^\/(?!\/)/.test(value)) {
        node.properties[key] = prefix + value;
      }
    }
    node.children?.forEach(visit);
  }
  return visit;
}

export default defineConfig({
  site: process.env.GITHUB_PAGES_ORIGIN,
  base,
  output: 'static',
  trailingSlash: 'always',
  devToolbar: { enabled: false },
  integrations: [react(), mdx()],
  markdown: { remarkPlugins: [remarkMath], rehypePlugins: [rehypeKatex, prefixContentUrls] },
});
