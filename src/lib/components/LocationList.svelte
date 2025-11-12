<script lang="ts">
  import type { Location } from "$lib/database.js";
  import LocationButton from "./LocationButton.svelte";

  let { locationsPromise, onLocationClick, wobble = false }: {
    locationsPromise: Promise<Location[]>,
    onLocationClick: (location: Location) => void,
    wobble?: boolean
  } = $props();
</script>

<div class="location-list" class:wobble>
  {#await locationsPromise}
    <div class="loading">Loading Locations...</div>
  {:then locations}
    <div class="grid-container">
      {#each locations as location (location.locationUuid)}
        <LocationButton {location} {onLocationClick} />
      {:else}
        <div class="empty">No locations found</div>
      {/each}
    </div>
  {:catch error}
    <div class="error">Error loading locations: {error.message}</div>
  {/await}
</div>

<style>
.location-list .grid-container {
    display: grid;
    grid-template-columns: 1fr 1fr;
    width: 100%;
}

.location-list.wobble :global(.location-button) {
    animation: wobble 0.5s infinite;
}

.loading,
.empty {
    font-size: 1.2em;
    text-align: center;
    color: #666;
    padding: 32px;
}

@keyframes wobble {
    0% { transform: translateX(4px) rotate(2deg); }
    15% { transform: translateX(-4px) rotate(-2deg); }
    30% { transform: translateX(4px) rotate(2deg); }
    45% { transform: translateX(-4px) rotate(-2deg); }
    60% { transform: translateX(2px) rotate(1deg); }
    75% { transform: translateX(-2px) rotate(-1deg); }
}
</style>

