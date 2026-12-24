// @ts-check
import { defineConfig } from 'astro/config';

// https://astro.build/config
export default defineConfig({
  site: 'https://bllin001.github.io',
	redirects: {
		'/media': '/blog/',
		'/writing': '/blog/',
	},
  image: {
    layout: 'constrained',
  },
});
