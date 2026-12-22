export const SITE = {
	name: 'Brian Llinás',
	role: 'Ph.D. Student in Computer Science',
	institution: 'Old Dominion University',
	location: 'Norfolk, VA',
	origin: 'Barranquilla → Norfolk',
	url: 'https://bllin001.github.io',
	email: 'bllin001@odu.edu',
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
