<script lang="ts">
  import { resolve } from "$app/paths";
  import CommentList from "$lib/components/CommentList.svelte";
  import type { PageData } from "./$types";

  let { data }: { data: PageData } = $props();
</script>

<svelte:head>
  <title>{data.tag.name} | Comment tag</title>
</svelte:head>

<main class="mx-auto max-w-5xl p-8">
  <nav class="mb-6 flex flex-wrap gap-4 text-sm" aria-label="Comment index navigation">
    <a class="link" href={resolve("/comments")}>All comments</a>
    <a class="link" href={resolve("/tags")}>All tags</a>
  </nav>

  <header class="mb-8">
    <p class="text-sm font-semibold tracking-wide text-slate-500 uppercase">Comment tag</p>
    <h1 class="mt-1 text-3xl font-bold">{data.tag.name}</h1>
    <p class="mt-2 text-slate-600">
      {data.comments.length}
      {data.comments.length === 1 ? "comment" : "comments"} with this tag.
    </p>
  </header>

  <CommentList comments={data.comments} emptyMessage="No comments have this tag." />
</main>
