<script lang="ts">
  import { resolve } from "$app/paths";
</script>

<div class="navbar shadow-sm">
  <div class="flex-1">
    <a class="font-bold text-xl hover:underline" href={resolve("/")}
      >A Pausanias Reader in Progress</a
    >
  </div>
  <nav class="flex-none" aria-label="Main navigation">
    <ul class="flex flex-wrap items-center gap-4 font-semibold sm:gap-6">
      <li><a href={resolve("/comments")} class="hover:underline">Comments</a></li>
      <li><a href={resolve("/tags")} class="hover:underline">Tags</a></li>
      <li><a href={resolve("/about")} class="hover:underline">About</a></li>
    </ul>
  </nav>
</div>
