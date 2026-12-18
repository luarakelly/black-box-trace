// @ts-check
import { defineConfig } from 'astro/config';

import react from '@astrojs/react';

import mdx from '@astrojs/mdx';

// https://astro.build/config
export default defineConfig({
  site: 'https://engineering-journal.lua-kellly.workers.dev',

  integrations: [react(), mdx()],

  vite: {
    // Pre-bundle everything the islands load, including what the 3D scenes import lazily. Otherwise the dev
    // server finds three.js on the first page load, re-bundles mid-load, and every island fails to start
    // ("Outdated Optimize Dep", "does not provide an export named createRoot").
    optimizeDeps: {
      include: [
        'react', 'react-dom', 'react-dom/client', 'react/jsx-runtime', 'react/jsx-dev-runtime',
        '@luarakelly/intrinsic-ui', 'lucide-react',
        'three', 'three/addons/loaders/GLTFLoader.js', 'three/addons/libs/meshopt_decoder.module.js',
        'three/addons/environments/RoomEnvironment.js', 'three/addons/geometries/RoundedBoxGeometry.js',
      ],
    },
  },
});