<script lang="ts">
  import type { Location } from "$lib/database.js";
  import LocationButton from "./LocationButton.svelte";

  export let locations: Location[] | Promise<Location[]>;
  export let onLocationClick: (location: Location) => void;
  export let wobble = false;

  let entries: Location[] = [];
  let loading = true;

  $: if (locations instanceof Promise) {
    locations.then((locs) => {
      entries = locs;
      loading = false;
    });
  } else {
    entries = locations;
    loading = false;
  }
</script>

<div class="location-list" class:wobble>
  {#if loading}
    <div class="loading">Loading Locations...</div>
  {/if}
  
  {#if !loading && entries.length === 0}
    <div class="empty">No locations found</div>
  {/if}
  
  {#if !loading && entries.length > 0}
    <div class="grid-container">
      {#each entries as location (location.locationUuid)}
        <LocationButton {location} {onLocationClick} />
      {/each}
    </div>
  {/if}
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

