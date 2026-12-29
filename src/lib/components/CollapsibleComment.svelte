<script lang="ts">
	import { resolve } from '$app/paths';
	import { getCommentPassageUrn, stringifyCommentCitation } from '$lib/comments';
	import { slugifyTag } from '$lib/tags';
	import type { Comment } from '$lib/types.js';

	interface Props {
		comment: Comment;
	}

	let { comment }: Props = $props();

	let isHighlighted = $state(Boolean(comment.isHighlighted));
	let isOpen = $state(Boolean(comment.isHighlighted));
	const bodyId = $derived(`${comment.urn}-body`);
	const citation = $derived(stringifyCommentCitation(comment));

	function toggleDetails() {
		isOpen = !isOpen;

		if (!isOpen) {
			isHighlighted = false;
		}
	}
</script>

<div
	class="mb-2 rounded-xs border"
	class:border-2={isHighlighted}
	class:border-secondary={isOpen && isHighlighted}
	id={comment.urn}
>
	<div class="p-4">
		<div class="flex items-start justify-between gap-3">
			<h3 class="text-base-content text-sm font-bold">
				<span class="text-sm font-medium text-slate-600">
					<a
						class="hover:underline"
						href={`${resolve('/passages/[urn]', { urn: getCommentPassageUrn(comment) })}#${comment.urn}`}
					>
						{citation}
					</a>
				</span>
			</h3>
			<button
				type="button"
				class="btn btn-sm btn-ghost shrink-0"
				aria-expanded={isOpen}
				aria-controls={bodyId}
				aria-label={`${isOpen ? 'Collapse' : 'Expand'} ${citation}`}
				onclick={toggleDetails}
			>
				{isOpen ? 'Hide' : 'Show'}
			</button>
		</div>
		{#if comment.lemma}
			<small class="mx-w-2xl mt-1 block text-sm text-slate-600">
				{comment.transcript || comment.lemma}
			</small>
		{/if}
		{#if comment.tags?.length}
			<div class="mt-2 flex flex-wrap gap-1" aria-label="Comment tags">
				{#each comment.tags as tag (tag)}
					<a
						class="badge badge-outline text-xs hover:bg-base-200"
						href={resolve('/tags/[slug]', { slug: slugifyTag(tag) })}
					>
						{tag}
					</a>
				{/each}
			</div>
		{/if}
	</div>
	<div id={bodyId} hidden={!isOpen} class="border-t px-4 py-3">
		<div class="comment-body prose max-w-2xl font-serif text-sm text-gray-800">
			{@html comment.body}
		</div>
	</div>
</div>

<style lang="postcss">
	.comment-body :global(a) {
		@apply underline;
	}
</style>
