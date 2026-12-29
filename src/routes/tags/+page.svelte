<script lang="ts">
  import { resolve } from "$app/paths";
  import type { PageData } from "./$types";

  let { data }: { data: PageData } = $props();
</script>

<svelte:head>
  <title>Tags | A Pausanias Reader in Progress</title>
</svelte:head>

<main class="mx-auto max-w-5xl p-8">
  <h1 class="text-3xl font-bold">Comment tags</h1>
  <p class="mt-2 mb-8 text-slate-600">
    Each tag has its own page listing the comments to which it applies. To combine filters, use the
    <a class="link" href={resolve("/comments")}>all-comments page</a>.
  </p>

  {#if data.tags.length}
    <ul class="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {#each data.tags as tag (tag.slug)}
        <li>
          <a
            class="flex h-full items-start justify-between gap-3 rounded-md border p-4 hover:bg-base-200"
            href={resolve("/tags/[slug]", { slug: tag.slug })}
          >
            <span>{tag.name}</span>
            <span class="badge badge-outline shrink-0">{tag.count}</span>
          </a>
        </li>
      {/each}
    </ul>
  {:else}
    <p class="rounded-md border border-dashed p-6 text-center text-slate-600">
      No tags have been added to the commentary yet.
    </p>
  {/if}
</main>
