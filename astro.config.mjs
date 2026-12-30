import { defineConfig } from 'astro/config';
import netlify from '@astrojs/netlify';

export default defineConfig({
  output: 'server',
  outDir: './dist-netlify',
  site: process.env.PUBLIC_SITE_URL || 'https://ngalangombo.id',
  adapter: netlify({ imageCDN: false, cacheOnDemandPages: false }),
});
