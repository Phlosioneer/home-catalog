<script lang="ts">
  import type { Location } from "$lib/database.js";

  let { location, onLocationClick }: {
    location: Location;
    onLocationClick: (location: Location) => void;
  } = $props();

</script>

<div 
  class="location-button" 
  role="button" 
  tabindex="0"
  onclick={() => onLocationClick(location)}
  onkeydown={e => e.key === "Enter" && onLocationClick(location)}
>
  <div class="location-button-name">{location.name}</div>
  <div class="location-button-clarifier">{location.clarifier ?? ""}</div>
</div>

<style>
.location-button {
    margin: 5% 10%;
    padding: 10% 0;
    font-size: 1.4em;
    text-align: center;
    border: 1px solid #ccc;
    border-radius: 5px;
    background-color: #f0f0f0;
    color: #333;
    cursor: pointer;
    transition: background-color 0.3s ease;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    user-select: none;
}

.location-button:hover {
    background-color: #e0e0e0;
}

.location-button:active {
    background-color: #d0d0d0;
}

.location-button-name {
    font-size: 1.4em;
    text-align: center;
}

.location-button-clarifier {
    font-size: 0.8em;
    text-align: center;
}
</style>

