import { describe, expect, it } from 'vitest';
import { collectTags, commentHasTag, filterCommentsByTags, slugifyTag } from './tags';

describe('slugifyTag', () => {
	it('normalizes case, diacritics, punctuation, and whitespace', () => {
		expect(slugifyTag('  Hēlios, temple (sanctuary)  ')).toBe('helios-temple-sanctuary');
		expect(slugifyTag('Gauls [Galatai]')).toBe('gauls-galatai');
	});

	it('keeps punctuation-only tags addressable', () => {
		expect(slugifyTag('***')).toMatch(/^tag-[a-z0-9]+$/);
	});
});

describe('collectTags', () => {
	it('counts each tag at most once per comment and merges equivalent slugs', () => {
		const tags = collectTags([
			{ tags: ['Hēlios', 'Athena', 'Hēlios'] },
			{ tags: ['Helios', 'Poseidon'] },
			{ tags: ['Athena'] }
		]);

		expect(tags).toEqual([
			{ count: 2, name: 'Athena', slug: 'athena' },
			{ count: 2, name: 'Hēlios', slug: 'helios' },
			{ count: 1, name: 'Poseidon', slug: 'poseidon' }
		]);
	});
});

describe('comment tag filtering', () => {
	const comments = [
		{ id: 1, tags: ['Athena'] },
		{ id: 2, tags: ['Poseidon', 'temple (sanctuary) of Athena'] },
		{ id: 3, tags: ['Theseus'] }
	];

	it('matches normalized tag names', () => {
		expect(commentHasTag(comments[1], 'temple-sanctuary-of-athena')).toBe(true);
		expect(commentHasTag(comments[0], 'poseidon')).toBe(false);
	});

	it('returns all comments when no tags are selected', () => {
		expect(filterCommentsByTags(comments, [])).toBe(comments);
	});

	it('returns comments matching any selected tag', () => {
		expect(filterCommentsByTags(comments, ['athena', 'poseidon']).map(({ id }) => id)).toEqual([
			1, 2
		]);
		expect(filterCommentsByTags(comments, ['unknown'])).toEqual([]);
	});
});
