import adapter from '@sveltejs/adapter-static';
import { vitePreprocess } from '@sveltejs/vite-plugin-svelte';
import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vite';
import os from 'os';

const hostname = os.hostname().toLowerCase();

export default defineConfig({
	plugins: [
		sveltekit({
			adapter: adapter({ pages: 'build' }),
			// Serve the prerendered page's styles with the HTML, including Inter.
			inlineStyleThreshold: 80_000,
			preprocess: vitePreprocess(),
			version: { pollInterval: 0 },
			prerender: {
				handleHttpError: ({ status, path, message }) => {
					if (status === 404 && path.endsWith('.pdf')) return;
					throw new Error(message);
				}
			},
			alias: {
				$root: 'src',
				$lib: './src/lib',
				$components: 'src/lib/components'
			}
		})
	],
	server: {
		allowedHosts: [`${hostname}.home`]
	}
});
