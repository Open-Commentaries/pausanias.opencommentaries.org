<script lang="ts">
  import { resolve } from "$app/paths";
  import CommentBrowser from "$lib/components/CommentBrowser.svelte";
  import type { PageData } from "./$types";

  let { data }: { data: PageData } = $props();
</script>

<svelte:head>
  <title>Comments | A Pausanias Reader in Progress</title>
</svelte:head>

<main class="mx-auto max-w-5xl p-8">
  <div class="mb-8">
    <h1 class="text-3xl font-bold">Comments</h1>
    <p class="mt-2 text-slate-600">
      Browse all published comments, or select one or more tags to filter the list. You can also
      <a class="link" href={resolve("/tags")}>browse the tag directory</a>.
    </p>
  </div>

  <CommentBrowser comments={data.comments} tags={data.tags} />
</main>
