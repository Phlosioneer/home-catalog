<script lang="ts">
  import { goto } from "$app/navigation";
  import { getLocations } from "$lib/database.js";
  import NavigationBar from "$lib/components/NavigationBar.svelte";
  import SearchBar from "$lib/components/SearchBar.svelte";
  import LocationList from "$lib/components/LocationList.svelte";

  const locations = getLocations();

  function onLocationClick(location: any) {
    goto(`/location-view?locationUuid=${location.locationUuid}`);
  }
</script>

<svelte:head>
  <title>Home Catalog</title>
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
</svelte:head>

<div id="navigation-bar">
  <NavigationBar currentPage="Home" />
</div>
<div id="search-bar">
  <SearchBar />
</div>
<div id="location-list">
  <LocationList {locations} {onLocationClick} />
</div>

