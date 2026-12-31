import { defineConfig } from 'astro/config';
import cloudflare from '@astrojs/cloudflare';

export default defineConfig({
  output: 'server',
  outDir: './dist',
  site: process.env.PUBLIC_SITE_URL || 'https://ngalangombo.my.id',
  adapter: cloudflare({ imageService: 'passthrough' }),
});
