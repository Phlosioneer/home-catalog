<script lang="ts">
  import type { Item } from "$lib/database.js";
  import Counter from "./Counter.svelte";
  import EditItemDialog from "./dialogs/EditItemDialog.svelte";

  const UNCOMMITTED_DELAY = 3000;

  // Note: If the item changes while there are uncommitted changes, we ignore the
  // new item. The changes are more important.
  let { item, onItemChange, expanded = false }: {
    item: Item;
    onItemChange: (item: Item, onCompleteOrError: () => void) => void;
    expanded?: boolean;
  } = $props();

  let editDialogVisible = $state(false);

  let uncommittedTimeout: ReturnType<typeof setTimeout> | undefined = undefined;
  let boxCountUncommitted: number | null = $state(null);
  let totalCountUncommitted: number | null = $state(null);
  let borrowedCountUncommitted: number | null = $state(null);

  let borrowedMaxValue = $derived(Math.max(
    totalCountUncommitted ?? item.totalCount,
    boxCountUncommitted ?? item.boxCount
  ));

  let shortNotes = $derived(item.notes.split("\n")[0].substring(0, 50));
  let boxCountText = $derived(item.boxCount > 0 ? `${item.boxCount} ${item.boxCount === 1 ? "box" : "boxes"}` : "");
  let totalCountText = $derived(`${item.totalCount} ${item.totalCount === 1 ? "item" : "items"}`);
  let changedFields = $state(Object.freeze(new Set<keyof Item>()));

  function toggleExpanded(event: MouseEvent) {
    event.stopPropagation();
    if (expanded) {
      commitChanges();
    }
    expanded = !expanded;
  }

  function deepArrayEquals(array1: string[], array2: string[]): boolean {
    if (array1.length !== array2.length) {
      return false;
    }
    for (let i = 0; i < array1.length; i++) {
      if (array1[i] !== array2[i]) {
        return false;
      }
    }
    return true;
  }

  function commitChanges(name?: string, notes?: string, keywords?: string[]) {
    clearTimeout(uncommittedTimeout);
    uncommittedTimeout = undefined;
    const newItem = { ...item };
    const newChangedFields = new Set<keyof Item>();
    if (name !== undefined && name !== item.name) {
      newItem.name = name;
      newChangedFields.add("name");
    }
    if (notes !== undefined && notes !== item.notes) {
      newItem.notes = notes;
      newChangedFields.add("notes");
    }
    if (keywords !== undefined && !deepArrayEquals(keywords, item.keywords)) {
      newItem.keywords = keywords;
      newChangedFields.add("keywords");
    }
    if (boxCountUncommitted !== null) {
      newItem.boxCount = boxCountUncommitted;
      boxCountUncommitted = null;
      newChangedFields.add("boxCount");
    }
    if (totalCountUncommitted !== null) {
      newItem.totalCount = totalCountUncommitted;
      totalCountUncommitted = null;
      newChangedFields.add("totalCount");
    }
    if (borrowedCountUncommitted !== null) {
      newItem.borrowedCount = borrowedCountUncommitted;
      borrowedCountUncommitted = null;
      newChangedFields.add("borrowedCount");
    }
    if (newChangedFields.size > 0) {
      changedFields = Object.freeze(changedFields.union(newChangedFields));
      onItemChange(newItem, () => {
        changedFields = Object.freeze(new Set<keyof Item>());
      });

      // Update the UI to reflect the changes. This doesn't change the parent's
      // state, nor does it change the original Item object.
      item = newItem;
    }
  }

  function onBoxCounterValueChange(value: number) {
    boxCountUncommitted = value;
    clearTimeout(uncommittedTimeout);
    uncommittedTimeout = setTimeout(() => {
      commitChanges();
    }, UNCOMMITTED_DELAY);
  }

  function onTotalCounterValueChange(value: number) {
    totalCountUncommitted = value;
    clearTimeout(uncommittedTimeout);
    uncommittedTimeout = setTimeout(() => {
      commitChanges();
    }, UNCOMMITTED_DELAY);
  }

  function onBorrowedCounterValueChange(value: number) {
    borrowedCountUncommitted = value;
    clearTimeout(uncommittedTimeout);
    uncommittedTimeout = setTimeout(() => {
      commitChanges();
    }, UNCOMMITTED_DELAY);
  }

  function onEditButtonClick(event: MouseEvent) {
    event.stopPropagation();
    editDialogVisible = true;
  }

  //function onDialogSave(values: { name: string, notes: string, keywords: string }) {
  function onDialogSave(name: string, notes: string, keywords: string[], rawValues: Record<string, string>) {
    commitChanges(name, notes, keywords);
  }
</script>

<div class="item-entry" onclick={(e) => e.stopPropagation()} onfocusout={(e) => commitChanges()}>
  <div class="indent"></div>
  
  {#if !expanded}
    <div class="collapsed-version" onclick={toggleExpanded}>
      <div class="name" class:pending-changes={changedFields.has("name")}>
        {item.name}
      </div>
      {#if (borrowedCountUncommitted ?? item.borrowedCount) > 0}
        <div class="borrow-quick-count" class:pending-changes={changedFields.has("borrowedCount")}>
          {(borrowedCountUncommitted ?? item.borrowedCount)}
        </div>
      {/if}
      <div class="short-notes" class:pending-changes={changedFields.has("notes")}>
        {shortNotes}
      </div>
      {#if (boxCountUncommitted ?? item.boxCount) > 0}
        <div class="box-count" class:pending-changes={changedFields.has("boxCount")}>
          {(boxCountUncommitted ?? item.boxCount)} {(boxCountUncommitted ?? item.boxCount) === 1 ? "box" : "boxes"}
        </div>
      {/if}
      {#if (totalCountUncommitted ?? item.totalCount) > 0 || (boxCountUncommitted ?? item.boxCount) === 0}
        <div class="total-count" class:pending-changes={changedFields.has("totalCount")}>
          {(totalCountUncommitted ?? item.totalCount)} {(totalCountUncommitted ?? item.totalCount) === 1 ? "item" : "items"}
        </div>
      {/if}
    </div>
  {:else}
    <div class="expanded-version" onclick={toggleExpanded}>
      <div class="name" class:pending-changes={changedFields.has("name")}>
        {item.name}
      </div>
      <div class="notes-container">
        <div class="notes" class:pending-changes={changedFields.has("notes")}>
          {item.notes}
        </div>
        <div class="keywords" class:pending-changes={changedFields.has("keywords")}>
          {item.keywords.join(", ")}
        </div>
      </div>
      <div class="box-counter"
          class:uncommitted-changes={boxCountUncommitted !== null}
          class:pending-changes={changedFields.has("boxCount")}>
        <Counter 
          singularName="box" 
          pluralName="boxes"
          onValueChange={onBoxCounterValueChange}
          value={boxCountUncommitted ?? item.boxCount}
        />
      </div>
      <div class="total-counter"
          class:uncommitted-changes={totalCountUncommitted !== null}
          class:pending-changes={changedFields.has("totalCount")}>
        <Counter 
          singularName="item" 
          pluralName="items"
          onValueChange={onTotalCounterValueChange}
          value={totalCountUncommitted ?? item.totalCount}
        />
      </div>
      <div class="borrowed-counter"
          class:uncommitted-changes={borrowedCountUncommitted !== null}
          class:pending-changes={changedFields.has("borrowedCount")}>
        <Counter 
          singularName="borrowed" 
          pluralName="borrowed"
          maxValue={borrowedMaxValue}
          onValueChange={onBorrowedCounterValueChange}
          value={borrowedCountUncommitted ?? item.borrowedCount}
        />
      </div>
      <button class="edit-button" onclick={onEditButtonClick}>Edit</button>
    </div>
  {/if}
</div>

<EditItemDialog 
  item={item}
  onSave={onDialogSave}
  visible={editDialogVisible}
></EditItemDialog>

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

.uncommitted-changes {
  /* For counter components */
  --counter-text-color: #8c0f02;
}

.collapsed-version .uncommitted-changes,
.expanded-version .uncommitted-changes {
  /* For everything else */
  color: #8c0f02;
}

.pending-changes {
  /* For counter components */
  --counter-text-color: #ffd700;
}

.collapsed-version .pending-changes,
.expanded-version .pending-changes {
  /* For everything else */
  color: #ffd700;
}

</style>

