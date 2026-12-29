import { describe, expect, it } from 'vitest';
import { getCommentPassageUrn, hasCommentContent, stringifyCommentCitation } from './comments';

const comment = { urn: 'urn:cts:greekLit:tlg0525.tlg001.apcip-nagy:1.2.3' };

describe('hasCommentContent', () => {
	it('excludes structural blocks without discarding genuine braced commentary', () => {
		const cases = [
			{ body: '## Scroll II. Corinth', expected: false },
			{ body: '{3.26.8', expected: false },
			{ body: '{8.7.1.}', expected: false },
			{ body: '{9.4.1.}', expected: false },
			{ body: '{1.1.1}', expected: false },
			{ body: '', expected: false },
			{ body: '## Scroll II. Corinth\nActual commentary.', expected: true },
			{ body: '{4§213.} As we see from Pliny, this is genuine commentary.', expected: true },
			{ body: '', tags: ['Athena'], expected: true }
		];

		expect(cases.map(({ body, tags }) => hasCommentContent({ body, tags }))).toEqual(
			cases.map(({ expected }) => expected)
		);
	});
});

describe('comment citation helpers', () => {
	it('formats the full passage citation', () => {
		expect(stringifyCommentCitation(comment)).toBe('Nagy (2025) on 1.2.3');
	});

	it('links to the containing chapter in the reader', () => {
		expect(getCommentPassageUrn(comment)).toBe('urn:cts:greekLit:tlg0525.tlg001:1.2');
	});
});
