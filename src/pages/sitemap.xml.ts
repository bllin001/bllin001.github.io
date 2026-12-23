import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { toCanonicalUrl } from '../utils/site';

function latestDate(dates: Array<string | undefined>): string | undefined {
	const valid = dates
		.filter((d): d is string => Boolean(d && /^\d{4}(-\d{2}(-\d{2})?)?$/.test(d)))
		.sort();
	return valid.at(-1);
}

export const GET: APIRoute = async () => {
	const [publications, milestones, talks, writingEntries] = await Promise.all([
		getCollection('publications'),
		getCollection('milestones'),
		getCollection('talks'),
		getCollection('writing'),
	]);

	const pubDates = publications.map((entry) => entry.data.isoDate);
	const talkDates = talks.map((entry) => entry.data.date);
	const milestoneDates = milestones.map((entry) => entry.data.date);
	const writingDates = writingEntries.map((entry) => entry.data.date);

	const staticPages: Array<{ path: string; lastmod?: string }> = [
		{ path: '/', lastmod: latestDate([...pubDates, ...talkDates, ...milestoneDates, ...writingDates]) },
		{ path: '/publications', lastmod: latestDate([...pubDates, ...talkDates]) },
		{ path: '/writing', lastmod: latestDate(writingDates) },
		{ path: '/cv', lastmod: latestDate([...pubDates, ...talkDates, ...milestoneDates]) },
	];

	const essayPages = writingEntries
		.filter((entry) => !entry.data.externalUrl)
		.map((entry) => ({
			path: `/writing/${entry.id}`,
			lastmod: entry.data.date,
		}));

	const entries = [...staticPages, ...essayPages].map((page) => ({
		loc: toCanonicalUrl(page.path),
		lastmod: page.lastmod,
	}));

	const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entries
	.map(
		(entry) =>
			`  <url><loc>${entry.loc}</loc>${entry.lastmod ? `<lastmod>${entry.lastmod}</lastmod>` : ''}</url>`,
	)
	.join('\n')}
</urlset>
`;

	return new Response(xml, {
		headers: {
			'Content-Type': 'application/xml; charset=utf-8',
		},
	});
};
