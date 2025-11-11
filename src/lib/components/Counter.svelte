<script lang="ts">
  const COUNTER_UPDATE_DELAY = 3000;

  export let value: number;
  export let singularName: string;
  export let pluralName: string;
  export let minValue = 0;
  export let maxValue = Infinity;
  export let onValueChange: ((value: number) => void) | null = null;

  let updateTimeout: ReturnType<typeof setTimeout> | undefined;
  let uncommittedChanges = false;

  function update() {
    // Update is handled reactively by Svelte
  }

  function onMinusButtonClick(event: MouseEvent) {
    event.stopPropagation();
    if (value > minValue) {
      changeValue(-1);
    }
  }

  function onPlusButtonClick(event: MouseEvent) {
    event.stopPropagation();
    if (value < maxValue) {
      changeValue(1);
    }
  }

  function changeValue(delta: number) {
    value += delta;
    if (onValueChange) {
      clearTimeout(updateTimeout);
      updateTimeout = setTimeout(handleDelayedUpdate, COUNTER_UPDATE_DELAY);
      uncommittedChanges = true;
    }
  }

  function handleDelayedUpdate() {
    updateTimeout = undefined;
    if (onValueChange) {
      onValueChange(value);
    }
    uncommittedChanges = false;
  }

  export function commitChanges() {
    if (updateTimeout !== undefined) {
      clearTimeout(updateTimeout);
      handleDelayedUpdate();
    }
  }

  function handleFocusOut() {
    commitChanges();
  }
</script>

<div class="counter" class:uncommitted-changes={uncommittedChanges} on:focusout={handleFocusOut}>
  <button 
    class="minus-button" 
    class:disabled={value <= minValue}
    on:click={onMinusButtonClick}
  >-</button>
  <div class="count">{value} {value === 1 ? singularName : pluralName}</div>
  <button 
    class="plus-button" 
    class:disabled={value >= maxValue}
    on:click={onPlusButtonClick}
  >+</button>
</div>

<style>
.counter {
    display: flex;
    flex-direction: row;
    align-items: center;
    gap: 4px;
}

.minus-button,
.plus-button {
    display: block;
    width: 40px;
    height: 40px;
    align-items: center;
    justify-content: center;
    font-size: 1.4em;
    font-weight: 600;
    border: 2px solid #ddd;
    border-radius: 8px;
    background-color: #fff;
    color: #333;
    cursor: pointer;
    transition: all 0.2s ease;
    user-select: none;
}

.minus-button:hover,
.plus-button:hover {
    background-color: #f0f0f0;
    border-color: #007bff;
    color: #007bff;
}

.minus-button:active,
.plus-button:active {
    transform: scale(0.95);
}

.minus-button.disabled,
.plus-button.disabled {
    opacity: 0.3;
    cursor: not-allowed;
    pointer-events: none;
}

.count {
    flex: 1;
    text-align: center;
    justify-content: center;
    font-size: 1em;
    font-weight: 500;
    color: #555;
    padding: 0 8px;
    white-space: nowrap;
}

.uncommitted-changes .count {
    color: #8c0f02;
}
</style>

