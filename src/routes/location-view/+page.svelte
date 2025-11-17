<script lang="ts">
  import { page } from "$app/state";
  import { getLocation } from "$lib/database.js";
  import NavigationBar from "$lib/components/NavigationBar.svelte";
  import SearchBar from "$lib/components/SearchBar.svelte";
  import LocationDetails from "$lib/components/LocationDetails.svelte";
  import SubLocationEntry from "$lib/components/SubLocationEntry.svelte";
  import type { Item, Location } from "$lib/database.js";
  import { updateItem } from "$lib/database.js";
  import MessageBar from "$lib/components/MessageBar.svelte";

  let currentMessage: string | null = $state(null);
  let currentMessageDuration: number | null = $state(null);
  let location: Location | null = $state(null);
  let initialLoadError: string | null = $state(null);

  // Not reactive.
  let updatesInProgress: Set<Promise<any>> = new Set();
  let reloadInProgress: Promise<any> | null = null;

  let isInitialLoad = $derived(location === null && initialLoadError === null);
  
  // This unattended promise cannot fail, it handles the error internally.
  initialLoad();
  
  async function initialLoad() {
    try {
      let locationUuid = page.url.searchParams.get("locationUuid");
      if (!locationUuid) {
        throw new Error("Location UUID not found");
      }
      location = await getLocation(locationUuid);
    } catch (error) {
      initialLoadError = error instanceof Error ? error.message : "Unknown error";
    }
  }
  
  async function onItemChange(item: Item, onCompleteOrError: () => void) {

    if (reloadInProgress) {
      // Wait for the reload to complete. This is recursive to handle the
      // reloadInProgress Promise being replaced by a new one, which happens
      // when the reload fails (to give time to read the error message).
      await reloadInProgress;
      onItemChange(item, onCompleteOrError);
      return;
    }

    const updatePromise = updateItem(item);
    updatesInProgress.add(updatePromise);
    updateInProgressMessage();
    try {
      await updatePromise;
      updatesInProgress.delete(updatePromise);
      updateInProgressMessage();
    } catch (error) {
      currentMessage = error instanceof Error ? error.message : "Unknown error";
      currentMessageDuration = 60 * 1000; // 1 minute
      updatesInProgress.delete(updatePromise);
    }

    if (reloadInProgress) {
      // Some other promise is already reloading the location.
      // I don't think this can happen, but it can't hurt to be safe.
      return;
    }

    reloadInProgress = getLocation(item.locationUuid);
    currentMessage = "Item updated successfully. Reloading location...";
    // Message will show until the reload is complete or fails.
    currentMessageDuration = null;
    
    let newLocation: Location;
    try {
      newLocation = await reloadInProgress;
    } catch (error) {
      currentMessage = error instanceof Error ? error.message : "Unknown error";
      currentMessageDuration = 60 * 1000; // 1 minute

      // Reassign the old location to itself to clear any "pending" state from
      // child components. Some pending state won't be cleared by assignment;
      // use the callback to clear it.
      onCompleteOrError();
      location = location;

      // Replace the reloadInProgress Promise with a new one that will complete
      // after a timeout, so the error message can be read before any other
      // pending updates clobber it.
      reloadInProgress = new Promise((resolve, reject) => {
        setTimeout(() => {
          resolve(null);
        }, 20 * 1000); // 20 seconds
      });
      
      // We will be the first code to run after the promise completes,
      // because no updates have a chance to await it before this await.
      await reloadInProgress;
      // Clear the reloadInProgress Promise so that other updates can start.
      reloadInProgress = null;

      // Don't do anything else here.
      return;
    }
    // We will be the first code to run after the promise completes,
    // because no updates have a chance to await before this returns or awaits.
    onCompleteOrError();
    reloadInProgress = null;
    location = newLocation;
    currentMessage = "Location reloaded successfully.";
    currentMessageDuration = 5 * 1000; // 5 seconds
  }

  function updateInProgressMessage() {
    if (updatesInProgress.size > 1) {
      currentMessage = `${updatesInProgress.size} updates in progress...`
    } else {
      currentMessage = "Updating item...";
    }
    // The message will show until the update is complete or fails.
    currentMessageDuration = null;
  }
</script>

<svelte:head>
  <title>Location View</title>
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
</svelte:head>

<NavigationBar currentPage="Location View" />
<MessageBar currentMessage={currentMessage} currentMessageDuration={currentMessageDuration} />

<!-- Using an {#await} block to wait for the database query doesn't actually
work. Whenever the promise changes value, the {#await} block is re-evaluated,
so the whole page is refreshed. We can't use the diff functionality of {#each}
if the page refreshes. So we need to do this complicated dance to emulate an
{#await} block without refreshing the page. -->

<!-- {#await locationPromise } -->
{#if isInitialLoad }
  <div class="loading">Loading location...</div>
<!-- {:then location} -->
{:else if location }
  <LocationDetails {location} />
  <SearchBar />
  {#each location.subLocations as subLocation (subLocation.name)}
    <SubLocationEntry {subLocation} {onItemChange} />
  {:else}
    <div class="empty">No sub locations found</div>
  {/each}
{:else if initialLoadError }
<!-- {:catch error} -->
  <div class="error">Error loading location: {initialLoadError}</div>
{:else}
  <!-- We should never get here -->
  <div class="error">Unknown error</div>
{/if}
<!-- {/await} -->

<style>
.loading,
.empty {
    font-size: 1.2em;
    text-align: center;
    color: #666;
    padding: 32px;
}
</style>

