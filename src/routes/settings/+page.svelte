<script lang="ts">
  import { getLocations, removeLocation } from "$lib/database.js";
  import NavigationBar from "$lib/components/NavigationBar.svelte";
  import MessageBar from "$lib/components/MessageBar.svelte";
  import LocationList from "$lib/components/LocationList.svelte";

  let removeMode: null | "removeActive" | "removeInProgress" = $state(null);
  let locationsPromise = $state(getLocations());

  let currentMessage: string | null = $state(null);
  let currentMessageDuration: number | null = $state(null);

  function showMessage(message: string, duration: number | null = null) {
    currentMessage = message;
    currentMessageDuration = duration;
  }

  async function onLocationClick(location: any) {
    if (removeMode === "removeActive") {
      removeMode = "removeInProgress";

      showMessage("Removing location...");
      await removeLocation(location);
      showMessage("Location removed successfully. Reloading locations...");
      locationsPromise = getLocations();
      locationsPromise.then(() => {
        showMessage("Locations reloaded!", 2000);
        removeMode = null;
      });
    } else {
      window.location.href = `/location-editor?locationUuid=${location.locationUuid}`;
    }
    removeMode = null;
  }

  function onRemoveButtonClick() {
    if (removeMode === "removeActive") {
      removeMode = null;
    } else if (removeMode === null) {
      removeMode = "removeActive";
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
  <NavigationBar currentPage="Settings" />
</div>
<div id="message-bar">
  <MessageBar currentMessage={currentMessage} currentMessageDuration={currentMessageDuration} />
</div>
<div id="editing-buttons">
  <div class="editing-buttons">
    <button class="add-button" onclick={onAddButtonClick}>Add</button>
    <button class="remove-button" onclick={onRemoveButtonClick}>Remove</button>
  </div>
</div>
<div id="location-list">
  <LocationList locationsPromise={locationsPromise} {onLocationClick} wobble={removeMode === "removeActive"} />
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

