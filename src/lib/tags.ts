import type { Comment, Tag } from './types';

export function slugifyTag(name: string): string {
	const slug = name
		.normalize('NFKD')
		.replace(/\p{Mark}/gu, '')
		.toLowerCase()
		.replace(/[^\p{Letter}\p{Number}]+/gu, '-')
		.replace(/^-+|-+$/g, '');

	if (slug) {
		return slug;
	}

	// Keep even a punctuation-only heading addressable without allowing all
	// such headings to collapse onto the same route.
	let hash = 0;

	for (const character of name) {
		hash = (hash * 31 + (character.codePointAt(0) ?? 0)) >>> 0;
	}

	return `tag-${hash.toString(36)}`;
}

export function collectTags(comments: Array<Pick<Comment, 'tags'>>): Tag[] {
	const tags = new Map<string, Tag>();

	for (const comment of comments) {
		const slugsInComment = new Set<string>();

		for (const name of comment.tags ?? []) {
			const trimmedName = name.trim();

			if (!trimmedName) {
				continue;
			}

			const slug = slugifyTag(trimmedName);

			if (slugsInComment.has(slug)) {
				continue;
			}

			slugsInComment.add(slug);
			const existing = tags.get(slug);

			if (existing) {
				existing.count += 1;
			} else {
				tags.set(slug, { count: 1, name: trimmedName, slug });
			}
		}
	}

	return [...tags.values()].sort((a, b) => a.name.localeCompare(b.name, 'en'));
}

export function commentHasTag(comment: Pick<Comment, 'tags'>, slug: string): boolean {
	return (comment.tags ?? []).some((name) => slugifyTag(name) === slug);
}

export function filterCommentsByTags<T extends Pick<Comment, 'tags'>>(
	comments: T[],
	selectedSlugs: string[]
): T[] {
	if (selectedSlugs.length === 0) {
		return comments;
	}

	return comments.filter((comment) => selectedSlugs.some((slug) => commentHasTag(comment, slug)));
}
