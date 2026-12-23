export const SITE = {
	name: 'Brian Llinás',
	firstName: 'Brian',
	lastName: 'Llinás',
	role: 'Ph.D. Student in Computer Science',
	institution: 'Old Dominion University',
	location: 'Norfolk, VA',
	origin: 'Barranquilla → Norfolk',
	url: 'https://bllin001.github.io',
	email: 'bllin001@odu.edu',
	twitterHandle: '@bllin001',
	orcid: '0009-0002-1344-9168',
	description:
		'Ph.D. student in Computer Science at Old Dominion University (WS-DL) researching multimedia storytelling in digital collections, computational archival science, and multimodal AI.',
	profiles: [
		{ label: 'Scholar', fullLabel: 'Google Scholar', href: 'https://scholar.google.com/citations?user=nE29OcUAAAAJ&hl=en' },
		{ label: 'GitHub', fullLabel: 'GitHub', href: 'https://github.com/bllin001' },
		{ label: 'ORCID', fullLabel: 'ORCID', href: 'https://orcid.org/0009-0002-1344-9168' },
		{ label: 'X', fullLabel: 'X (@bllin001)', href: 'https://x.com/bllin001' },
		{ label: 'LinkedIn', fullLabel: 'LinkedIn', href: 'https://www.linkedin.com/in/brian-jesus-llinas-marimon/' },
	],
	advisors: {
		nelson: 'https://www.cs.odu.edu/~mln/',
		wsdl: 'https://oduwsdl.github.io/',
		park: 'https://fs.wp.odu.edu/h1park/',
		storymodelers: 'https://www.storymodelers.org/',
	},
} as const;

export const OG_IMAGE_PATH = '/og-card.png?v=2';
export const OG_IMAGE_ALT =
	'Brian Llinás — Ph.D. Student in Computer Science at Old Dominion University (WS-DL)';
export const PERSON_IMAGE_PATH = '/profile-photo.jpg';

export const SITE_IDS = {
	website: `${SITE.url}/#website`,
	person: `${SITE.url}/#person`,
} as const;

export function toCanonicalUrl(pathname: string): string {
	const raw = pathname.startsWith('/') ? pathname : `/${pathname}`;
	if (raw === '/') return `${SITE.url}/`;
	const normalized = /\.[a-z0-9]+$/i.test(raw) || raw.endsWith('/') ? raw : `${raw}/`;
	return new URL(normalized, SITE.url).href;
}

export function buildWebSiteNode() {
	return {
		'@type': 'WebSite',
		'@id': SITE_IDS.website,
		url: `${SITE.url}/`,
		name: SITE.name,
		description: SITE.description,
		inLanguage: 'en',
		publisher: { '@id': SITE_IDS.person },
	};
}

export function buildPersonNode(options?: {
	full?: boolean;
	includeLanguages?: boolean;
}) {
	const base = {
		'@type': 'Person',
		'@id': SITE_IDS.person,
		name: SITE.name,
		givenName: SITE.firstName,
		familyName: SITE.lastName,
		alternateName: ['Brian J. Llinás', 'Brian Llinas'],
		jobTitle: SITE.role,
		url: `${SITE.url}/`,
		email: `mailto:${SITE.email}`,
		image: new URL(PERSON_IMAGE_PATH, SITE.url).href,
		affiliation: {
			'@type': 'CollegeOrUniversity',
			name: SITE.institution,
			sameAs: 'https://www.odu.edu/',
		},
		alumniOf: {
			'@type': 'CollegeOrUniversity',
			name: 'Universidad del Norte',
		},
		sameAs: SITE.profiles.map((p) => p.href),
	};

	if (!options?.full && !options?.includeLanguages) {
		return base;
	}

	return {
		...base,
		...(options?.full
			? {
					description: SITE.description,
					identifier: {
						'@type': 'PropertyValue',
						propertyID: 'ORCID',
						value: SITE.orcid,
						url: `https://orcid.org/${SITE.orcid}`,
					},
					knowsAbout: [
						'Multimedia Storytelling',
						'Web Archives',
						'Digital Libraries',
						'Computational Archival Science',
						'Multimodal AI',
						'Autonomous Decision-Making',
						'Inverse Reinforcement Learning',
						'Modeling and Simulation',
					],
				}
			: {}),
		...(options?.includeLanguages
			? { knowsLanguage: ['Spanish', 'English', 'German'] }
			: {}),
	};
}

export function buildBreadcrumbList(
	pageUrl: string,
	items: Array<{ name: string; path: string }>,
) {
	return {
		'@type': 'BreadcrumbList',
		'@id': `${pageUrl}#breadcrumb`,
		itemListElement: items.map((item, idx) => ({
			'@type': 'ListItem',
			position: idx + 1,
			name: item.name,
			item: toCanonicalUrl(item.path),
		})),
	};
}

export function serializeJsonLd(data: Record<string, unknown>): string {
	return JSON.stringify(data).replace(/</g, '\\u003c');
}

export function formatShortDate(iso: string): string {
	const [y, m, d] = iso.split('-').map(Number);
	const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
	if (y && m && months[m - 1]) {
		return d ? `${months[m - 1]} ${d}, ${y}` : `${months[m - 1]} ${y}`;
	}
	return iso;
}

export function formatCompactDate(iso: string): string {
	const [y, m] = iso.split('-').map(Number);
	const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
	if (y && m && months[m - 1]) {
		return `${months[m - 1]} ${y}`;
	}
	return iso;
}

const ITALIC_JOURNAL_RE = /(International Journal on Digital Libraries|\bMathematics\b)/g;

export function splitJournalItalics(text: string): Array<{ text: string; italic: boolean }> {
	if (!text) return [];
	const parts: Array<{ text: string; italic: boolean }> = [];
	let lastIndex = 0;
	for (const match of text.matchAll(ITALIC_JOURNAL_RE)) {
		const idx = match.index ?? 0;
		if (idx > lastIndex) {
			parts.push({ text: text.slice(lastIndex, idx), italic: false });
		}
		parts.push({ text: match[0], italic: true });
		lastIndex = idx + match[0].length;
	}
	if (lastIndex < text.length) {
		parts.push({ text: text.slice(lastIndex), italic: false });
	}
	return parts;
}
