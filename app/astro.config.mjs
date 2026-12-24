// @ts-check
import { defineConfig } from 'astro/config';

import react from '@astrojs/react';

import mdx from '@astrojs/mdx';
import remarkDirective from 'remark-directive';

import remarkArticleBlocks from './src/lib/article/remark-article-blocks.mjs';

// https://astro.build/config
export default defineConfig({
  site: 'https://engineering-journal.lua-kellly.workers.dev',

  // the About and Portfolio pages became the desk on the home page; old links still arrive
  redirects: { '/about': '/', '/portfolio': '/' },

  // articles: :::blocks in Markdown become article components (src/components/article/blocks)
  integrations: [react(), mdx({ remarkPlugins: [remarkDirective, remarkArticleBlocks] })],

  vite: {
    // Pre-bundle everything the pages load, including what the 3D desk imports lazily. Otherwise the dev
    // server finds three.js on the first page load, re-bundles mid-load, and every island fails to start
    // ("Outdated Optimize Dep", "does not provide an export named createRoot").
    optimizeDeps: {
      include: [
        'react', 'react-dom', 'react-dom/client', 'react/jsx-runtime', 'react/jsx-dev-runtime',
        '@luarakelly/intrinsic-ui', 'lucide-react',
        'three', 'three/addons/geometries/RoundedBoxGeometry.js', 'three/addons/loaders/EXRLoader.js',
      ],
    },
  },
});