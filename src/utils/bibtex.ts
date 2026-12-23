export type PublicationCategory =
	| 'journal'
	| 'conference'
	| 'preprint'
	| 'presentation';

export interface ParsedBibEntry {
	id: string;
	entryType: string;
	category: PublicationCategory;
	title: string;
	authorsRaw: string;
	authors: string[];
	authorsFormatted: string;
	venue: string;
	venueShort: string;
	publisher: string;
	volume: string;
	number: string;
	pages: string;
	year: number;
	month: number;
	monthLabel: string;
	sortKey: number;
	isoDate: string;
	dateLabel: string;
	doi: string;
	url: string;
	eprint: string;
	archivePrefix: string;
	primaryClass: string;
	rawBibtex: string;
}

const ALLOWED_ENTRY_TYPES = new Set(['article', 'inproceedings', 'conference', 'misc']);

const MONTH_LABELS = [
	'',
	'Jan',
	'Feb',
	'Mar',
	'Apr',
	'May',
	'Jun',
	'Jul',
	'Aug',
	'Sep',
	'Oct',
	'Nov',
	'Dec',
];

const MONTH_MAP: Record<string, number> = {
	jan: 1,
	january: 1,
	feb: 2,
	february: 2,
	mar: 3,
	march: 3,
	apr: 4,
	april: 4,
	may: 5,
	jun: 6,
	june: 6,
	jul: 7,
	july: 7,
	aug: 8,
	august: 8,
	sep: 9,
	sept: 9,
	september: 9,
	oct: 10,
	october: 10,
	nov: 11,
	november: 11,
	dec: 12,
	december: 12,
};

const LATEX_ACCENTS: Array<[RegExp, string]> = [
	[/\{\\'a\}|\\'\{a\}|\\'a/g, 'á'],
	[/\{\\'e\}|\\'\{e\}|\\'e/g, 'é'],
	[/\{\\'i\}|\\'\{i\}|\\'i|\\'\{\\i\}|\\'\\i/g, 'í'],
	[/\{\\'o\}|\\'\{o\}|\\'o/g, 'ó'],
	[/\{\\'u\}|\\'\{u\}|\\'u/g, 'ú'],
	[/\{\\'A\}|\\'\{A\}|\\'A/g, 'Á'],
	[/\{\\'E\}|\\'\{E\}|\\'E/g, 'É'],
	[/\{\\'I\}|\\'\{I\}|\\'I/g, 'Í'],
	[/\{\\'O\}|\\'\{O\}|\\'O/g, 'Ó'],
	[/\{\\'U\}|\\'\{U\}|\\'U/g, 'Ú'],
	[/\{\\`a\}|\\`\{a\}|\\`a/g, 'à'],
	[/\{\\`e\}|\\`\{e\}|\\`e/g, 'è'],
	[/\{\\`o\}|\\`\{o\}|\\`o/g, 'ò'],
	[/\{\\`u\}|\\`\{u\}|\\`u/g, 'ù'],
	[/\{\\~n\}|\\~\{n\}|\\~n/g, 'ñ'],
	[/\{\\~N\}|\\~\{N\}|\\~N/g, 'Ñ'],
	[/\{\\~a\}|\\~\{a\}|\\~a/g, 'ã'],
	[/\{\\~o\}|\\~\{o\}|\\~o/g, 'õ'],
	[/\{\\\^a\}|\\\^\{a\}|\\\^a/g, 'â'],
	[/\{\\\^e\}|\\\^\{e\}|\\\^e/g, 'ê'],
	[/\{\\\^o\}|\\\^\{o\}|\\\^o/g, 'ô'],
	[/\{\\c\{c\}\}|\\c\{c\}|\\c c/g, 'ç'],
	[/\{\\c\{C\}\}|\\c\{C\}|\\c C/g, 'Ç'],
	[/\{\\"u\}|\\"\{u\}|\\"u/g, 'ü'],
	[/\{\\"o\}|\\"\{o\}|\\"o/g, 'ö'],
	[/\{\\"a\}|\\"\{a\}|\\"a/g, 'ä'],
	[/\{\\&\}|\\&/g, '&'],
	[/\{\\%\}|\\%/g, '%'],
	[/\\_/g, '_'],
	[/---/g, '—'],
	[/--/g, '–'],
];

export function decodeLatex(input: string): string {
	let out = input.replace(/\s+/g, ' ').trim();
	for (const [pattern, replacement] of LATEX_ACCENTS) {
		out = out.replace(pattern, replacement);
	}
	// Strip unescaped grouping braces preserved for BibTeX capitalization
	out = out.replace(/\\([{}])/g, '$1').replace(/(?<!\\)[{}]/g, '');
	return out.trim();
}

export function normalizeForSearch(input: string): string {
	return input
		.normalize('NFD')
		.replace(/\p{Diacritic}/gu, '')
		.replace(/[\u2010-\u2015\u2212-]/g, ' ')
		.replace(/[\u2018\u2019]/g, "'")
		.replace(/\s+/g, ' ')
		.toLowerCase()
		.trim();
}

export function isOwnerName(author: string): boolean {
	const norm = normalizeForSearch(author).replace(/[^a-z\s]/g, '').trim();
	return (
		norm === 'brian llinas' ||
		norm === 'brian j llinas' ||
		norm === 'brian jesus llinas marimon' ||
		norm === 'b llinas'
	);
}

export function formatAuthorName(raw: string): string {
	const clean = decodeLatex(raw);
	if (clean.includes(',')) {
		const [family, ...rest] = clean.split(',').map((s) => s.trim());
		const given = rest.join(' ');
		const full = `${given} ${family}`.trim();
		if (isOwnerName(full)) return 'Brian Llinás';
		return full;
	}
	if (isOwnerName(clean)) return 'Brian Llinás';
	return clean;
}

function splitTopLevelAuthors(raw: string): string[] {
	const normalized = raw.replace(/\s+/g, ' ').trim();
	const parts: string[] = [];
	let depth = 0;
	let start = 0;
	for (let i = 0; i < normalized.length; i++) {
		const ch = normalized[i];
		if (ch === '\\' && i + 1 < normalized.length) {
			i++;
			continue;
		}
		if (ch === '{') depth++;
		else if (ch === '}') depth = Math.max(0, depth - 1);
		if (depth === 0 && normalized.slice(i, i + 5).toLowerCase() === ' and ') {
			parts.push(normalized.slice(start, i).trim());
			start = i + 5;
			i += 4;
		}
	}
	const tail = normalized.slice(start).trim();
	if (tail) parts.push(tail);
	return parts;
}

function parseMonth(raw: string | undefined): { num: number; label: string } {
	if (!raw) return { num: 0, label: '' };
	const clean = decodeLatex(raw).toLowerCase().replace(/\.$/, '').trim();
	const numeric = Number.parseInt(clean, 10);
	if (/^\d+$/.test(clean) && numeric >= 1 && numeric <= 12) {
		return { num: numeric, label: MONTH_LABELS[numeric] };
	}
	const mapped = MONTH_MAP[clean];
	if (mapped) {
		return { num: mapped, label: MONTH_LABELS[mapped] };
	}
	return { num: 0, label: '' };
}

function classifyEntry(
	id: string,
	entryType: string,
	fields: Record<string, string>,
): PublicationCategory {
	const type = entryType.toLowerCase();
	if (!ALLOWED_ENTRY_TYPES.has(type)) {
		throw new Error(
			`Unsupported BibTeX entry type "@${entryType}" for "${id}". Public publications.bib may only contain published, conference, or arXiv preprint entries (never @unpublished or WIP).`,
		);
	}
	if (type === 'article') return 'journal';
	if (type === 'misc') {
		if (fields.archiveprefix?.toLowerCase() === 'arxiv' || fields.eprint) {
			return 'preprint';
		}
		throw new Error(
			`Unsupported @misc entry "${id}" without arXiv eprint metadata in public publications.bib.`,
		);
	}
	const booktitle = (fields.booktitle ?? '').toLowerCase();
	if (booktitle.includes('msvscc') || booktitle.includes('student capstone')) {
		return 'presentation';
	}
	return 'conference';
}

function deriveVenueShort(category: PublicationCategory, fields: Record<string, string>): string {
	if (category === 'preprint' && fields.eprint) {
		return `arXiv:${decodeLatex(fields.eprint)}`;
	}
	const venue = decodeLatex(fields.journal || fields.booktitle || fields.publisher || '');
	if (venue.includes('Winter Simulation Conference')) {
		return 'Winter Simulation Conference (WSC)';
	}
	if (venue.includes('SBP-BRiMS')) {
		return 'International Conference on Social Computing, Behavioral-Cultural Modeling and Prediction and Behavior Representation in Modeling and Simulation (SBP-BRiMS)';
	}
	if (venue.includes('MSVSCC')) {
		return 'Modeling, Simulation and Visualization Student Capstone Conference (MSVSCC)';
	}
	return venue;
}

export function parseBibtex(source: string): ParsedBibEntry[] {
	const entries: ParsedBibEntry[] = [];
	const seenIds = new Set<string>();
	const len = source.length;
	let i = 0;

	while (i < len) {
		const at = source.indexOf('@', i);
		if (at === -1) break;

		// Skip standard BibTeX % comment lines
		const lineStart = source.lastIndexOf('\n', at) + 1;
		const beforeAt = source.slice(lineStart, at);
		if (beforeAt.includes('%')) {
			const lineEnd = source.indexOf('\n', at);
			i = lineEnd === -1 ? len : lineEnd + 1;
			continue;
		}

		const typeMatch = source.slice(at + 1).match(/^([a-zA-Z]+)\s*\{/);
		if (!typeMatch) {
			i = at + 1;
			continue;
		}

		const entryType = typeMatch[1].toLowerCase();
		const bodyStart = at + 1 + typeMatch[0].length;

		// Match balancing unescaped braces for the whole entry
		let depth = 1;
		let j = bodyStart;
		while (j < len && depth > 0) {
			const ch = source[j];
			if (ch === '\\' && j + 1 < len) {
				j += 2;
				continue;
			}
			if (ch === '{') depth++;
			else if (ch === '}') depth--;
			j++;
		}
		if (depth !== 0) {
			throw new Error(`Malformed BibTeX entry starting with "@${entryType}" (unclosed brace).`);
		}

		const rawBibtex = source.slice(at, j).trim();
		const body = source.slice(bodyStart, j - 1);
		i = j;

		if (entryType === 'comment' || entryType === 'string' || entryType === 'preamble') {
			continue;
		}

		const firstComma = body.indexOf(',');
		if (firstComma === -1) {
			throw new Error(`Malformed BibTeX entry "@${entryType}" (missing key comma).`);
		}
		const id = body.slice(0, firstComma).trim();
		if (!id) {
			throw new Error(`Malformed BibTeX entry "@${entryType}" (empty citation key).`);
		}
		if (seenIds.has(id)) {
			throw new Error(`Duplicate BibTeX key "${id}" in publications.bib.`);
		}
		seenIds.add(id);

		const fieldsBody = body.slice(firstComma + 1);
		const fields: Record<string, string> = {};
		let k = 0;

		while (k < fieldsBody.length) {
			while (k < fieldsBody.length && /[\s,]/.test(fieldsBody[k])) k++;
			if (k >= fieldsBody.length) break;

			const nameMatch = fieldsBody.slice(k).match(/^([a-zA-Z0-9_-]+)\s*=\s*/);
			if (!nameMatch) {
				throw new Error(
					`Malformed field syntax in BibTeX entry "${id}" near: ${fieldsBody.slice(k, k + 32)}`,
				);
			}

			const key = nameMatch[1].toLowerCase();
			k += nameMatch[0].length;

			let value = '';
			if (fieldsBody[k] === '{') {
				let vDepth = 1;
				let vEnd = k + 1;
				while (vEnd < fieldsBody.length && vDepth > 0) {
					const ch = fieldsBody[vEnd];
					if (ch === '\\' && vEnd + 1 < fieldsBody.length) {
						vEnd += 2;
						continue;
					}
					if (ch === '{') vDepth++;
					else if (ch === '}') vDepth--;
					vEnd++;
				}
				if (vDepth !== 0) {
					throw new Error(`Unclosed brace in field "${key}" of BibTeX entry "${id}".`);
				}
				value = fieldsBody.slice(k + 1, vEnd - 1);
				k = vEnd;
			} else if (fieldsBody[k] === '"') {
				let vDepth = 0;
				let vEnd = k + 1;
				let closed = false;
				while (vEnd < fieldsBody.length) {
					const ch = fieldsBody[vEnd];
					if (ch === '\\' && vEnd + 1 < fieldsBody.length) {
						vEnd += 2;
						continue;
					}
					if (ch === '{') vDepth++;
					else if (ch === '}') vDepth = Math.max(0, vDepth - 1);
					else if (ch === '"' && vDepth === 0) {
						closed = true;
						break;
					}
					vEnd++;
				}
				if (!closed) {
					throw new Error(`Unclosed quote in field "${key}" of BibTeX entry "${id}".`);
				}
				value = fieldsBody.slice(k + 1, vEnd);
				k = vEnd + 1;
			} else {
				let vEnd = k;
				while (vEnd < fieldsBody.length && fieldsBody[vEnd] !== ',' && fieldsBody[vEnd] !== '\n') {
					vEnd++;
				}
				value = fieldsBody.slice(k, vEnd).trim();
				k = vEnd;
			}
			fields[key] = value.trim();
		}

		const category = classifyEntry(id, entryType, fields);
		const year = Number.parseInt(decodeLatex(fields.year ?? '0'), 10) || 0;
		const monthInfo = parseMonth(fields.month);
		const authors = splitTopLevelAuthors(fields.author ?? '').map(formatAuthorName);
		const isoMonth = monthInfo.num > 0 ? String(monthInfo.num).padStart(2, '0') : '';
		const isoDate = year > 0 ? (isoMonth ? `${year}-${isoMonth}` : `${year}`) : '';
		const dateLabel = year > 0 ? (monthInfo.label ? `${monthInfo.label} ${year}` : `${year}`) : '';

		entries.push({
			id,
			entryType,
			category,
			title: decodeLatex(fields.title ?? ''),
			authorsRaw: fields.author ?? '',
			authors,
			authorsFormatted: authors.join(', '),
			venue: decodeLatex(fields.journal || fields.booktitle || ''),
			venueShort: deriveVenueShort(category, fields),
			publisher: decodeLatex(fields.publisher ?? ''),
			volume: decodeLatex(fields.volume ?? ''),
			number: decodeLatex(fields.number ?? ''),
			pages: decodeLatex(fields.pages ?? ''),
			year,
			month: monthInfo.num,
			monthLabel: monthInfo.label,
			sortKey: year * 100 + monthInfo.num,
			isoDate,
			dateLabel,
			doi: decodeLatex(fields.doi ?? ''),
			url: decodeLatex(fields.url ?? ''),
			eprint: decodeLatex(fields.eprint ?? ''),
			archivePrefix: decodeLatex(fields.archiveprefix ?? ''),
			primaryClass: decodeLatex(fields.primaryclass ?? ''),
			rawBibtex,
		});
	}

	return entries.sort((a, b) => b.sortKey - a.sortKey || a.title.localeCompare(b.title));
}

export const CATEGORY_ORDER: PublicationCategory[] = [
	'journal',
	'conference',
	'preprint',
	'presentation',
];

export const CATEGORY_LABELS: Record<PublicationCategory, string> = {
	journal: 'Peer-Reviewed Journal Articles',
	conference: 'Peer-Reviewed Conference Papers',
	preprint: 'Preprints',
	presentation: 'Non-Peer-Reviewed Presentations',
};

export const CATEGORY_BADGES: Record<PublicationCategory, string> = {
	journal: 'Journal',
	conference: 'Conference',
	preprint: 'Preprint',
	presentation: 'Presentation',
};
