<script lang="ts">
  import { page } from "$app/state";
  import { getLocation } from "$lib/database.js";
  import NavigationBar from "$lib/components/NavigationBar.svelte";
  import SearchBar from "$lib/components/SearchBar.svelte";
  import LocationDetails from "$lib/components/LocationDetails.svelte";
  import SubLocationEntry from "$lib/components/SubLocationEntry.svelte";

  let locationUuid = page.url.searchParams.get("locationUuid");
  
  let locationPromise = locationUuid ? getLocation(locationUuid) : Promise.reject(new Error("Page search params did not contain locationUuid: " + page.url.searchParams.toString()));
  
</script>

<svelte:head>
  <title>Location View</title>
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
</svelte:head>

<div id="navigation-bar">
  <NavigationBar currentPage="Location View" />
</div>

{#await locationPromise}
  <div class="loading">Loading location...</div>
{:then location}
  <div id="location-details">
    <LocationDetails {location} />
  </div>
  <div id="search-bar">
    <SearchBar />
  </div>
  <div id="sub-location-list">
    {#each location.subLocations as subLocation (subLocation.name)}
      <SubLocationEntry {subLocation} />
    {:else}
      <div class="empty">No sub locations found</div>
    {/each}
  </div>
{:catch error}
  <div class="error">Error loading location: {error.message}</div>
{/await}

<style>
.loading,
.empty {
    font-size: 1.2em;
    text-align: center;
    color: #666;
    padding: 32px;
}
</style>

