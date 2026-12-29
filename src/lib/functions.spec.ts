import { describe, expect, it } from 'vitest';
import { hasCommentContent } from './comments';
import { parseCitable, parseText, renderMarkdown } from './functions';

const URN = 'urn:cts:greekLit:tlg0525.tlg001.apcip-nagy:1.1.1';

describe('parseCitable', () => {
	it('parses Pandoc tag metadata separately from the comment body', () => {
		const comment = parseCitable(
			{},
			`@${URN}\n:tags: ["Athena", "nāos ‘temple, shrine’"]\n§1.1. Comment body.`
		);

		expect(comment).toMatchObject({
			body: '§1.1. Comment body.',
			tags: ['Athena', 'nāos ‘temple, shrine’'],
			urn: URN
		});
	});

	it('collects and deduplicates tags from every section in a URN block', () => {
		const comment = parseCitable(
			{},
			`@${URN}\n:tags: ["Athena"]\nFirst section.\n#### Second section\n:tags: ["Poseidon", "Athena"]\nSecond body.`
		);

		expect(comment?.tags).toEqual(['Athena', 'Poseidon']);
		expect(comment?.body).toContain('First section.');
		expect(comment?.body).toContain('#### Second section');
		expect(comment?.body).not.toContain(':tags:');
	});

	it('retains existing scalar citable properties', () => {
		const comment = parseCitable({}, `@${URN}\n:lemma: temple\nComment body.`);

		expect(comment).toMatchObject({ body: 'Comment body.', lemma: 'temple' });
	});

	it('rejects malformed tag metadata', () => {
		expect(() => parseCitable({}, `@${URN}\n:tags: not-json\nBody`)).toThrow(
			'Invalid JSON in :tags: metadata'
		);
		expect(() => parseCitable({}, `@${URN}\n:tags: ["Athena", 2]\nBody`)).toThrow(
			'Expected :tags: metadata to be an array of strings'
		);
	});
});

describe('parseText', () => {
	it('parses each URN-delimited block with the commentary attributes', () => {
		const blocks = parseText(
			`---\ntitle: Test commentary\n---\n@${URN}\n:tags: ["Athena"]\nFirst comment.\n---\n@urn:cts:greekLit:tlg0525.tlg001.apcip-nagy:1.1.2\n`
		);

		expect(blocks).toHaveLength(2);
		expect(blocks[0]).toMatchObject({
			body: 'First comment.',
			commentaryAttributes: { title: 'Test commentary' },
			tags: ['Athena']
		});
		expect(blocks[1]?.body).toBe('');
	});

	it('filters structural blocks from a real-Markdown fixture', () => {
		const blocks = parseText(
			`@urn:cts:greekLit:tlg0525.tlg001.apcip-nagy:1.44.10\n## Scroll II. Corinth\n---\n@urn:cts:greekLit:tlg0525.tlg001.apcip-nagy:3.26.7\n{3.26.8\n---\n@urn:cts:greekLit:tlg0525.tlg001.apcip-nagy:1.2.1\n{4§213.} Genuine commentary.`
		);
		const publishableUrns = blocks.flatMap((block) =>
			block && hasCommentContent(block) ? [block.urn] : []
		);

		expect(publishableUrns).toEqual(['urn:cts:greekLit:tlg0525.tlg001.apcip-nagy:1.2.1']);
	});
});

describe('renderMarkdown', () => {
	it('adds the deployment base path to commentary image URLs', async () => {
		const originalBasePath = process.env.BASE_PATH;
		process.env.BASE_PATH = '/reader';

		try {
			const html = await renderMarkdown('<img src="/commentaries/img/media/image1.jpeg" />');
			expect(html).toContain('src="/reader/commentaries/img/media/image1.jpeg"');
		} finally {
			if (originalBasePath === undefined) {
				delete process.env.BASE_PATH;
			} else {
				process.env.BASE_PATH = originalBasePath;
			}
		}
	});
});
