<script lang="ts">
  import type { Item } from "$lib/database.js";
  import { updateItemBoxCount, updateItemTotalCount, updateItemBorrowedCount, updateItemNameNotesAndKeywords } from "$lib/database.js";
  import Counter from "./Counter.svelte";
  import FormDialog from "./FormDialog.svelte";

  export let item: Item;

  let expanded = false;
  let boxCounter: Counter;
  let totalCounter: Counter;
  let borrowedCounter: Counter;
  let editDialog: FormDialog;

  function toggleExpanded(event: MouseEvent) {
    event.stopPropagation();
    if (expanded) {
      commitChanges();
    }
    expanded = !expanded;
  }

  function commitChanges() {
    boxCounter?.commitChanges();
    totalCounter?.commitChanges();
    borrowedCounter?.commitChanges();
  }

  function onBoxCounterValueChange(value: number) {
    item.boxCount = value;
    updateItemBoxCount(item);
    item = item; // Trigger reactivity
  }

  function onTotalCounterValueChange(value: number) {
    item.totalCount = value;
    updateItemTotalCount(item);
    item = item; // Trigger reactivity
  }

  function onBorrowedCounterValueChange(value: number) {
    item.borrowedCount = value;
    updateItemBorrowedCount(item);
    item = item; // Trigger reactivity
  }

  function onEditButtonClick(event: MouseEvent) {
    event.stopPropagation();
    editDialog.show({
      name: item.name,
      notes: item.notes,
      keywords: item.keywords.join(" ")
    });
  }

  function onDialogSave(values: Record<string, string>) {
    item.name = values.name;
    item.notes = values.notes;
    item.keywords = values.keywords.split(/[ \t,]+/).filter(k => k.length > 0);
    updateItemNameNotesAndKeywords(item);
    item = item; // Trigger reactivity
  }

  $: shortNotes = item.notes.split("\n")[0].substring(0, 50);
  $: boxCountText = item.boxCount > 0 ? `${item.boxCount} ${item.boxCount === 1 ? "box" : "boxes"}` : "";
  $: totalCountText = `${item.totalCount} ${item.totalCount === 1 ? "item" : "items"}`;
  $: borrowedMaxValue = Math.max(item.totalCount, item.boxCount);
</script>

<div class="item-entry" on:click={(e) => e.stopPropagation()}>
  <div class="indent"></div>
  
  {#if !expanded}
    <div class="collapsed-version" on:click={toggleExpanded}>
      <div class="name">{item.name}</div>
      {#if item.borrowedCount > 0}
        <div class="borrow-quick-count">{item.borrowedCount}</div>
      {/if}
      <div class="short-notes">{shortNotes}</div>
      {#if boxCountText}
        <div class="box-count">{boxCountText}</div>
      {/if}
      {#if item.totalCount > 0 || item.boxCount === 0}
        <div class="total-count">{totalCountText}</div>
      {/if}
    </div>
  {:else}
    <div class="expanded-version" on:click={toggleExpanded}>
      <div class="name">{item.name}</div>
      <div class="notes-container">
        <div class="notes">{item.notes}</div>
        <div class="keywords">{item.keywords.join(", ")}</div>
      </div>
      <div class="box-counter">
        <Counter 
          bind:this={boxCounter}
          bind:value={item.boxCount} 
          singularName="box" 
          pluralName="boxes"
          onValueChange={onBoxCounterValueChange}
        />
      </div>
      <div class="total-counter">
        <Counter 
          bind:this={totalCounter}
          bind:value={item.totalCount} 
          singularName="item" 
          pluralName="items"
          onValueChange={onTotalCounterValueChange}
        />
      </div>
      <div class="borrowed-counter">
        <Counter 
          bind:this={borrowedCounter}
          bind:value={item.borrowedCount} 
          singularName="borrowed" 
          pluralName="borrowed"
          maxValue={borrowedMaxValue}
          onValueChange={onBorrowedCounterValueChange}
        />
      </div>
      <button class="edit-button" on:click={onEditButtonClick}>Edit</button>
    </div>
  {/if}
</div>

<FormDialog 
  bind:this={editDialog}
  formFields={{
    name: { type: "text", label: "Name" },
    notes: { type: "textarea", label: "Notes" },
    keywords: { type: "text", label: "Keywords" }
  }}
  onSave={onDialogSave}
/>

<style>
.item-entry {
    display: flex;
    flex-direction: row;
    padding: 0 16px;
    background-color: #99b3d6;
    transition: background-color 0.2s ease;
}

.item-entry:hover {
    background-color: #7f96b5;
}

.indent {
    width: 0;
}

.collapsed-version, 
.expanded-version {
    flex: 1;
}

.collapsed-version {
    display: flex;
    flex-direction: row;
    gap: 8px;
    cursor: pointer;
    padding: 12px 0;
}

.collapsed-version .name {
    font-size: 1.2em;
    font-weight: 500;
    text-align: left;
    color: #333;
}

.collapsed-version .borrow-quick-count {
    text-align: left;
    font-size: 0.9em;
    color: #666;
    padding: 2px 8px;
    background-color: #e3f2fd;
    border-radius: 12px;
    align-self: center;
}

.collapsed-version .short-notes {
    flex: 1;
    font-size: 0.95em;
    text-align: left;
    font-style: italic;
    color: #777;
}

.expanded-version {
    display: grid;
    grid-template-columns: auto auto 1fr auto;
    grid-template-rows: auto auto auto 1fr auto;
    gap: 8px;
    padding: 12px 0;
    cursor: pointer;
}

.expanded-version .name {
    grid-column: 1;
    grid-row: 1;
    font-size: 1.2em;
    font-weight: 500;
    text-align: left;
    color: #333;
}

.expanded-version .notes-container {
    grid-column: 1 / 4;
    grid-row: 2 / 6;
    display: flex;
    flex-direction: column;
    gap: 8px;
}

.notes-container .notes {
    flex: 1;
    font-size: 0.95em;
    text-align: left;
    color: #555;
    line-height: 1.5;
    white-space: pre-wrap;
}

.notes-container .keywords {
    font-size: 0.8em;
    text-align: left;
    color: #999;
}

.box-counter {
    grid-column: 4;
    grid-row: 1;
}

.total-counter {
    grid-column: 4;
    grid-row: 2;
}

.borrowed-counter {
    grid-column: 4;
    grid-row: 3;
}

.edit-button {
    grid-column: 4;
    grid-row: 5;
    width: fit-content;
    justify-self: right;
    padding: 8px 16px;
    background-color: #28a745;
    color: white;
    border: none;
    border-radius: 6px;
    cursor: pointer;
    font-size: 0.9em;
    transition: background-color 0.2s ease;
}

.edit-button:hover {
    background-color: #218838;
}
</style>

