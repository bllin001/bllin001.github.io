import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { SITE } from '../utils/site';

export const GET: APIRoute = async () => {
	const staticPaths = ['/', '/publications', '/writing', '/cv'];
	const writingEntries = await getCollection('writing');
	const essayPaths = writingEntries
		.filter((entry) => !entry.data.externalUrl)
		.map((entry) => `/writing/${entry.id}`);

	const urls = [...staticPaths, ...essayPaths].map((path) => new URL(path, SITE.url).href);

	const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((url) => `  <url><loc>${url}</loc></url>`).join('\n')}
</urlset>
`;

	return new Response(xml, {
		headers: {
			'Content-Type': 'application/xml; charset=utf-8',
		},
	});
};
