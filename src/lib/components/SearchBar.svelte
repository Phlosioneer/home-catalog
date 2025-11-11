<script lang="ts">
  // In milliseconds.
  const SEARCH_DELAY = 500;

  let inputValue = "";
  let searchTimeout: ReturnType<typeof setTimeout> | undefined;

  function onInput() {
    clearTimeout(searchTimeout);
    searchTimeout = setTimeout(() => {
      console.log("search bar input", inputValue);
      searchTimeout = undefined;
    }, SEARCH_DELAY);
  }

  function onClear() {
    inputValue = "";
    clearTimeout(searchTimeout);
    searchTimeout = undefined;
  }
</script>

<div class="search-bar">
  <input type="text" placeholder="Search" bind:value={inputValue} on:input={onInput} />
  <button class="clear-button" on:click={onClear}>X</button>
</div>

<style>
.search-bar {
    --input-h-padding: 10px;
    background-color: #f0f0f0;
    border: 1px solid #ccc;
    border-radius: 5px;
    padding: 10px;
    position: relative;
    display: flex;
    flex-direction: row;
}

input {
    flex: 1;
    border: none;
    padding: var(--input-h-padding);
    font-size: 1.2em;
}

.clear-button {
    opacity: 0.5;
    position: absolute;
    right: 10px;
    top: 50%;
    transform: translateY(-50%);
    height: calc(100% - 2 * var(--input-h-padding));
    aspect-ratio: 1 / 1;
    font-size: 1.2em;
    font-weight: bold;
    color: #333;
    cursor: pointer;
    transition: opacity 0.3s ease;
    user-select: none;
    background: none;
    border: none;
}
</style>

