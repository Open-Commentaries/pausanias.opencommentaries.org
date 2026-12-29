import { getAllComments } from '$lib/functions';
import { collectTags } from '$lib/tags';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async () => {
	const comments = await getAllComments();

	return { comments, tags: collectTags(comments) };
};

export const prerender = true;
