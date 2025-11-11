<script lang="ts">
  import { getLocations, removeLocation } from "$lib/database.js";
  import NavigationBar from "$lib/components/NavigationBar.svelte";
  import MessageBar from "$lib/components/MessageBar.svelte";
  import LocationList from "$lib/components/LocationList.svelte";

  let navigationBar: NavigationBar;
  let messageBar: MessageBar;
  let wobble = false;
  let removeMode: null | "removeActive" | "removeInProgress" = null;
  let locations = getLocations();

  async function onLocationClick(location: any) {
    if (removeMode === "removeActive") {
      removeMode = "removeInProgress";
      wobble = false;

      messageBar.show("Removing location...");
      await removeLocation(location);
      messageBar.show("Location removed successfully. Reloading locations...");
      locations = getLocations();
      messageBar.show("Locations reloaded!", 2000);
      removeMode = null;
    } else {
      window.location.href = `/location-editor?locationUuid=${location.locationUuid}`;
    }
    removeMode = null;
  }

  function onRemoveButtonClick() {
    if (removeMode === "removeActive") {
      wobble = false;
      removeMode = null;
    } else if (removeMode === null) {
      removeMode = "removeActive";
      wobble = true;
    }
  }

  function onAddButtonClick() {
    console.log("add button clicked");
  }
</script>

<svelte:head>
  <title>Settings</title>
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
</svelte:head>

<div id="navigation-bar">
  <NavigationBar bind:this={navigationBar} currentPage="Settings" />
</div>
<div id="message-bar">
  <MessageBar bind:this={messageBar} {navigationBar} />
</div>
<div id="editing-buttons">
  <div class="editing-buttons">
    <button class="add-button" on:click={onAddButtonClick}>Add</button>
    <button class="remove-button" on:click={onRemoveButtonClick}>Remove</button>
  </div>
</div>
<div id="location-list">
  <LocationList {locations} {onLocationClick} {wobble} />
</div>

<style>
.editing-buttons {
    display: flex;
    flex-direction: row;
    align-items: center;
    padding: 10px;
}

.add-button {
    background-color: green;
    color: white;
    padding: 10px;
    border-radius: 5px;
    cursor: pointer;
    border: none;
}

.add-button:hover {
    background-color: darkgreen;
}

.remove-button {
    background-color: red;
    color: white;
    padding: 10px;
    border-radius: 5px;
    cursor: pointer;
    border: none;
}

.remove-button:hover {
    background-color: darkred;
}
</style>

