<script lang="ts">
  import { untrack } from "svelte";

  // In milliseconds.
  const DEFAULT_SEARCH_DELAY = 500;

  // Using a class to avoid the implicit deep reactive behavior of objects.
  // To minimize reactivity mistakes, the whole class is deeply read-only.
  class SearchTerms {
    public readonly terms: ReadonlyArray<Readonly<{ negated: boolean, term: string }>>;

    constructor(value: string) {
      this.terms = value.split(",")
        .map(term => term.trim())
        .map(term => term.startsWith("-") ? { negated: true, term: term.substring(1).trim() } : { negated: false, term })
        .filter(term => term.term.length > 0)
        .map(term => Object.freeze(term));
      this.terms = Object.freeze(this.terms);
    }
  }

  let { value = $bindable(new SearchTerms("")), valueUpdateDelay = DEFAULT_SEARCH_DELAY }: {
    value?: SearchTerms;
    valueUpdateDelay?: number;
  } = $props();

  $inspect(value);

  let rawValue = $state("");

  // Not part of reactive state. Anything that cares about this will see the rawValue
  // change to "".
  // INVARIANT: If true, then searchTimeout is defined OR the $effect is scheduled to run.
  let clearPressed = false;

  // Not part of reactive state.
  let searchTimeout: ReturnType<typeof setTimeout> | undefined = undefined;
  
  $effect(() => {
    // Don't track the valueUpdateDelay dependency, it's not really reactive
    // despite being a $prop.
    const delay = untrack(() => valueUpdateDelay);

    // Read the raw value outside the timeout to register it as a dependency.
    // It won't change between the read and the timeout, or else the effect
    // would be re-run, so we can cache it in a local variable. We also need
    // to do this before the first possible return to ensure that the effect
    // remains subscribed to rawValue.
    let _rawValue = rawValue;

    if (clearPressed || delay === 0) {
      // If there was a pending searchTimeout, it's already been cleared by $effect
      // calling the returned cleanup function.

      // Immediately update the output value.
      value = new SearchTerms("");
      clearPressed = false;
      return;
    }
    
    searchTimeout = setTimeout(() => {
      searchTimeout = undefined;
      value = new SearchTerms(_rawValue);
    }, delay);

    // Before the next effect runs, clear the timeout of the previous effect.
    return () => {
      clearTimeout(searchTimeout);
      searchTimeout = undefined;
    };
  });

  function onClear() {
    clearPressed = true;
    rawValue = "";
    // The main $effect will handle all other side effects, in response to the
    // rawValue change.
  }

  function handleFocusOut() {
    // Cancel any pending effect.
    clearTimeout(searchTimeout);
    searchTimeout = undefined;

    // Update the output value.
    value = new SearchTerms(rawValue);

    // This shouldn't matter, but we set it to maintain the invariant.
    clearPressed = false;
  }
</script>

<div class="search-bar" onfocusout={handleFocusOut}>
  <input type="search" placeholder="Search" bind:value={rawValue}/>
  <button class="clear-button" onclick={onClear}>X</button>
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

