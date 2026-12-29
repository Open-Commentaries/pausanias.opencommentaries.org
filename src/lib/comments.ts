import CTS_URN from './cts_urn';
import type { Comment } from './types';

const SCROLL_HEADING_REGEX = /^## Scroll\s+\S/;
const LOCATION_MARKER_REGEX = /^\{\d+(?:\.\d+){2}\.?\}?$/;

export function hasCommentContent(comment: Pick<Comment, 'body' | 'tags'>): boolean {
	const content = comment.body
		.split('\n')
		.filter((line) => {
			const trimmed = line.trim();
			return !SCROLL_HEADING_REGEX.test(trimmed) && !LOCATION_MARKER_REGEX.test(trimmed);
		})
		.join('\n')
		.trim();

	return content.length > 0 || Boolean(comment.tags?.length);
}

export function stringifyCommentCitation(comment: Pick<Comment, 'urn'>): string {
	const { integerCitations } = new CTS_URN(comment.urn);
	const citation = integerCitations[0]?.join('.') ?? 'unknown passage';

	return `Nagy (2025) on ${citation}`;
}

export function getCommentPassageUrn(comment: Pick<Comment, 'urn'>): string {
	const urn = new CTS_URN(comment.urn);
	const work = urn.workComponent?.split('.').slice(0, 2).join('.');
	const passage = urn.citations[0]?.split('.').slice(0, 2).join('.');

	if (!work || !passage) {
		throw new Error(`Cannot derive a passage URN from ${comment.urn}`);
	}

	return `urn:cts:greekLit:${work}:${passage}`;
}
