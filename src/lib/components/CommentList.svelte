<script lang="ts">
	import type { Comment } from '$lib/types';
	import CollapsibleComment from './CollapsibleComment.svelte';

	interface Props {
		comments: Comment[];
		emptyMessage?: string;
	}

	let { comments, emptyMessage = 'No comments found.' }: Props = $props();
</script>

{#if comments.length}
	<div>
		{#each comments as comment (comment.urn)}
			<CollapsibleComment {comment} />
		{/each}
	</div>
{:else}
	<p class="rounded-md border border-dashed p-6 text-center text-slate-600">{emptyMessage}</p>
{/if}
