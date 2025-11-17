<script lang="ts">
  import type { Item, SubLocation } from "$lib/database.js";
  import ItemEntry from "./ItemEntry.svelte";

  let { subLocation, onItemChange, expanded = false }: {
    subLocation: SubLocation,
    onItemChange: (item: Item, onCompleteOrError: () => void) => void,
    expanded?: boolean
  } = $props();

  let items = $derived(Object.values(subLocation.items)
      .sort((a, b) => a.name.localeCompare(b.name)));

  function onAddButtonClick(event: MouseEvent) {
    event.stopPropagation();
    expanded = true;
  }

  function onToggleItemList() {
    expanded = !expanded;
  }
</script>

<div class="sub-location-entry" class:expanded>
  <div class="header" onclick={onToggleItemList}>
    <div class="name">{subLocation.name}</div>
    <div class="count">Entries: {items.length}</div>
    <div class="toggle-indicator">
      <div class="down-arrow">▼</div>
    </div>
    <button type="button" class="add-button" onclick={onAddButtonClick}>+</button>
  </div>
  <div class="item-list">
    {#if items.length === 0}
      <div class="empty">No items found</div>
    {:else}
      {#each items as item (item.itemUuid)}
        <ItemEntry {item} {onItemChange} />
      {/each}
    {/if}
  </div>
</div>

<style>
.sub-location-entry {
    border-radius: 12px;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
    transition: box-shadow 0.2s ease;
    margin-bottom: 5px;
    margin-top: 5px;
    overflow-y: hidden;
    background-color: #99b3d6;
}

.header {
    background-color: #d0def0;
    border-radius: 12px;
    display: grid;
    grid-template-columns: 1fr auto auto;
    gap: 12px;
    padding: 16px;
    cursor: pointer;
    user-select: none;
}

.header .name {
    grid-column: 1;
    grid-row: 1;
    text-align: left;
    font-weight: 600;
    font-size: 1.3em;
    color: #333;
}

.header .count {
    grid-column: 1;
    grid-row: 2;
    text-align: left;
    font-size: 0.95em;
    color: #666;
}

.header .add-button {
    grid-column: 3;
    grid-row: 1 / 3;
    width: 50px;
    height: 50px;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 1.6em;
    font-weight: 600;
    color: #007bff;
    cursor: pointer;
    transition: all 0.2s ease;
    user-select: none;
    background: none;
    border: 2px solid #007bff;
    border-radius: 12px;
    background-color: #f8f9fa;
}

.header .add-button:hover {
    background-color: #007bff;
    color: white;
    transform: scale(1.05);
}

.header .add-button:active {
    transform: scale(0.95);
}

.header .toggle-indicator {
    width: 50px;
    height: 50px;
    grid-column: 2;
    grid-row: 1 / 3;
    display: flex;
    align-items: center;
    justify-content: center;
}

.header .down-arrow {
    font-size: 1.4em;
    font-weight: bold;
    font-family: sans-serif;
    color: #666;
    transform: rotate(-90deg);
    transition: transform 0.3s ease, color 0.2s ease;
}

.sub-location-entry.expanded .header .down-arrow {
    transform: rotate(0deg);
    color: #007bff;
}

.sub-location-entry.expanded .item-list {
    display: block;
}

.item-list {
    display: none;
}

.empty {
    font-size: 1.1em;
    text-align: center;
    color: #999;
    padding: 24px;
    font-style: italic;
}
</style>

