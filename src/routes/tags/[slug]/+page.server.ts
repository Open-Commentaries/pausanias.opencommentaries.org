import { error } from '@sveltejs/kit';
import { getAllComments } from '$lib/functions';
import { collectTags, commentHasTag } from '$lib/tags';
import type { EntryGenerator, PageServerLoad } from './$types';

export const entries: EntryGenerator = async () => {
	const comments = await getAllComments();

	return collectTags(comments).map((tag) => ({ slug: tag.slug }));
};

export const load: PageServerLoad = async ({ params }) => {
	const comments = await getAllComments();
	const tag = collectTags(comments).find((candidate) => candidate.slug === params.slug);

	if (!tag) {
		error(404, `Unknown comment tag: ${params.slug}`);
	}

	return {
		tag,
		comments: comments.filter((comment) => commentHasTag(comment, tag.slug))
	};
};

export const prerender = true;
