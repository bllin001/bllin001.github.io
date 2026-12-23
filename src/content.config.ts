import { defineCollection } from 'astro:content';
import { file, glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { parseBibtex } from './utils/bibtex';

const research = defineCollection({
	loader: file('src/data/research.yaml'),
	schema: z.object({
		id: z.string(),
		title: z.string(),
		context: z.string(),
		summary: z.string(),
		href: z.union([z.url(), z.string().startsWith('/')]).optional(),
		icon: z.enum(['archive', 'autonomous', 'simulation']).optional(),
		artAlt: z.string().optional(),
	}),
});

const milestones = defineCollection({
	loader: file('src/data/milestones.yaml'),
	schema: z.object({
		id: z.string(),
		date: z.string(),
		dateLabel: z.string(),
		kind: z.enum(['milestone', 'service', 'award', 'talk', 'software']),
		text: z.string(),
		url: z.union([z.url(), z.string().startsWith('/')]).optional(),
		linkText: z.string().optional(),
		links: z
			.array(
				z.object({
					text: z.string(),
					url: z.url(),
				}),
			)
			.optional(),
	}),
});

const talks = defineCollection({
	loader: file('src/data/talks.yaml'),
	schema: z.object({
		id: z.string(),
		title: z.string(),
		event: z.string(),
		date: z.string(),
		dateLabel: z.string(),
		location: z.string().optional(),
		kind: z.enum(['talk', 'poster', 'demo', 'panel']),
		slides: z.url().optional(),
		video: z.url().optional(),
		blog: z.url().optional(),
		url: z.union([z.url(), z.string().startsWith('/')]).optional(),
		note: z.string().optional(),
		thumbAlt: z.string().optional(),
		newsText: z.string().optional(),
		newsLinkText: z.string().optional(),
	}),
});

const teaching = defineCollection({
	loader: file('src/data/teaching.yaml'),
	schema: z.object({
		id: z.string(),
		institution: z.string(),
		department: z.string(),
		role: z.string(),
		period: z.string(),
		summary: z.string(),
		courses: z.array(z.string()),
	}),
});

const service = defineCollection({
	loader: file('src/data/service.yaml'),
	schema: z.object({
		id: z.string(),
		role: z.string(),
		venue: z.string(),
		publisher: z.string(),
		period: z.string(),
		detail: z.string(),
	}),
});

const grants = defineCollection({
	loader: file('src/data/grants.yaml'),
	schema: z.object({
		id: z.string(),
		agency: z.string(),
		award: z.string(),
		title: z.string(),
		role: z.string(),
		period: z.string(),
		amount: z.string(),
		attribution: z.string(),
	}),
});

const publications = defineCollection({
	loader: file('src/data/publications.bib', {
		parser: (text) => parseBibtex(text),
	}),
	schema: z.object({
		id: z.string(),
		entryType: z.string(),
		category: z.enum(['journal', 'conference', 'preprint', 'presentation']),
		title: z.string(),
		authorsRaw: z.string(),
		authors: z.array(z.string()),
		authorsFormatted: z.string(),
		venue: z.string(),
		venueShort: z.string(),
		publisher: z.string(),
		volume: z.string(),
		number: z.string(),
		pages: z.string(),
		year: z.number(),
		month: z.number(),
		monthLabel: z.string(),
		sortKey: z.number(),
		isoDate: z.string(),
		dateLabel: z.string(),
		doi: z.string(),
		url: z.string(),
		eprint: z.string(),
		archivePrefix: z.string(),
		primaryClass: z.string(),
		rawBibtex: z.string(),
	}),
});

const writing = defineCollection({
	loader: glob({ pattern: '**/*.md', base: './src/content/writing' }),
	schema: ({ image }) =>
		z.object({
			title: z.string(),
			authors: z.string().default('Brian Llinás'),
			date: z.string(),
			venue: z.string(),
			kind: z.string(),
			readTimeMinutes: z.number().int().positive(),
			summary: z.string(),
			externalUrl: z.url().optional(),
			codeUrl: z.url().optional(),
			paperKey: z.string().optional(),
			cover: image().optional(),
			coverDark: image().optional(),
			coverAlt: z.string().optional(),
			coverTypo: z.string().optional(),
			coverTypoSub: z.string().optional(),
			featured: z.boolean().default(false),
			marginNote: z.string().optional(),
			bibtex: z.string().optional(),
		}),
});

export const collections = {
	research,
	milestones,
	talks,
	teaching,
	service,
	grants,
	publications,
	writing,
};
