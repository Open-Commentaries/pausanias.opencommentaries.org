<script lang="ts">
	import { filterCommentsByTags } from '$lib/tags';
	import type { Comment, Tag } from '$lib/types';
	import CommentList from './CommentList.svelte';

	interface Props {
		comments: Comment[];
		tags: Tag[];
	}

	let { comments, tags }: Props = $props();
	let selectedSlugs = $state<string[]>([]);
	let filteredComments = $derived(filterCommentsByTags(comments, selectedSlugs));
</script>

<section aria-labelledby="tag-filter-heading" class="mb-8 rounded-md border bg-base-200 p-4">
	<div class="flex flex-wrap items-center justify-between gap-2">
		<div>
			<h2 id="tag-filter-heading" class="text-lg font-semibold">Filter by tags</h2>
			<p class="text-sm text-slate-600">Show comments matching any selected tag.</p>
		</div>
		<button
			type="button"
			class="btn btn-sm btn-outline"
			disabled={selectedSlugs.length === 0}
			onclick={() => (selectedSlugs = [])}
		>
			Clear filters{selectedSlugs.length ? ` (${selectedSlugs.length})` : ''}
		</button>
	</div>

	{#if tags.length}
		<div class="mt-4 grid max-h-96 gap-2 overflow-y-auto pr-2 md:grid-cols-2 lg:grid-cols-3">
			{#each tags as tag (tag.slug)}
				<label class="flex cursor-pointer items-start gap-2 rounded-sm bg-base-100 p-2 text-sm">
					<input
						type="checkbox"
						class="checkbox checkbox-sm mt-0.5"
						bind:group={selectedSlugs}
						value={tag.slug}
					/>
					<span class="flex-1">{tag.name}</span>
					<span class="text-slate-500" aria-label={`${tag.count} comments`}>{tag.count}</span>
				</label>
			{/each}
		</div>
	{:else}
		<p class="mt-4 text-sm text-slate-600">No tags have been added to the commentary yet.</p>
	{/if}
</section>

<p class="mb-4 text-sm text-slate-600" aria-live="polite">
	Showing {filteredComments.length} of {comments.length} comments.
</p>

<CommentList
	comments={filteredComments}
	emptyMessage={selectedSlugs.length
		? 'No comments match the selected tags. Clear one or more filters to see other comments.'
		: 'No comments have been published yet.'}
/>
