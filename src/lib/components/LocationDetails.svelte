<script lang="ts">
  import type { Location } from "$lib/database.js";

  let { location, showDiagram = $bindable(false) }: {
    location: Location,
    showDiagram?: boolean
  } = $props();

  function onToggleDiagram() {
    showDiagram = !showDiagram;
  }
</script>

<div class="location-details" class:has-diagram={!!location.diagramUrl}>
  <div class="location-details-container">
    <div class="icon-container">
      {#if location.icon}
        <img src={location.icon} alt={location.name} class="location-icon" />
      {/if}
    </div>
    <div class="location-name">{location.name}</div>
    <div class="location-clarifier">{location.clarifier ?? ""}</div>
    {#if location.diagramUrl}
      <button type="button" class="show-diagram-button" onclick={onToggleDiagram}>
        {showDiagram ? "Hide Diagram" : "Show Diagram"}
      </button>
    {/if}
  </div>
  {#if location.diagramUrl && showDiagram}
    <img 
      src={location.diagramUrl} 
      alt="Location Diagram" 
      class="diagram"
      onclick={() => window.location.href = location.diagramUrl || ""}
    />
  {/if}
</div>

<style>
.location-details {
    width: 100%;
    padding-bottom: 12px;
}

.location-details-container {
    display: grid;
    grid-template-columns: auto 1fr;
    grid-template-rows: auto auto auto;
    align-items: center;
    justify-content: center;
    gap: 8px;
}

.icon-container {
    grid-column: 1;
    grid-row: 1 / 4;
    margin-right: 12px;
}

.location-icon {
    width: 50px;
    height: 50px;
    border-radius: 50%;
    background-color: #f5f5f5;
    padding: 10px;
    display: flex;
    align-items: center;
    justify-content: center;
    box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.location-name {
    grid-column: 2;
    grid-row: 1;
    font-size: 1.4em;
    font-weight: 600;
    text-align: left;
    color: #333;
}

.location-clarifier {
    grid-column: 2;
    grid-row: 2;
    font-size: 0.9em;
    text-align: left;
    color: #666;
}

.show-diagram-button {
    display: none;
}

.location-details.has-diagram .show-diagram-button {
    display: block;
    grid-column: 2;
    grid-row: 3;
    font-size: 0.9em;
    text-align: left;
    width: fit-content;
    padding: 6px 12px;
    background-color: #007bff;
    color: white;
    border: none;
    border-radius: 6px;
    cursor: pointer;
    transition: background-color 0.2s ease;
}

.location-details.has-diagram .show-diagram-button:hover {
    background-color: #0056b3;
}

.diagram {
    width: 100%;
    margin-top: 16px;
    border-radius: 8px;
    box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
    cursor: pointer;
    transition: transform 0.2s ease;
}

.diagram:hover {
    transform: scale(1.02);
}
</style>

