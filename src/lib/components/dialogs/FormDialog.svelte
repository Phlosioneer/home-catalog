<script lang="ts" module>
  import { getContext } from "svelte";

  const REGISTER_FIELD = Symbol("REGISTER_FIELD");
  export function registerField(key: string, valueGetter: () => any, isValidGetter: () => boolean) {
    const handler = getContext<(key: string, valueGetter: () => any, isValidGetter: () => boolean) => void>(REGISTER_FIELD);
    handler(key, valueGetter, isValidGetter);
  }
</script>

<script lang="ts">
  import Dialog from "./Dialog.svelte";
  import { setContext, type Snippet } from "svelte";

  let { onSave = null, onDismissed = null, visible = false, children}: {
    onSave?: null | ((values: Record<string, any>) => void);
    onDismissed?: null | (() => void);
    visible?: boolean;
    children: Snippet<[]>;
  } = $props();

  const validGetters = $state<(() => boolean)[]>([]);
  const valueGetters = $state<[string, () => any][]>([]);

  // Whenever a new entry is added to validGetters, this $derived will re-run.
  // Then, while looping through the getters, it will $.get() the new value and
  // automatically subscribe to it.
  const isValid = $derived(validGetters.every(getter => getter()));
  // A similar dance happens for values in this $derived.
  const values = $derived(Object.fromEntries(valueGetters.map(([key, getter]) => [key, getter()])));

  setContext(REGISTER_FIELD, handleRegisterField);
  
  function handleDismissed() {
    visible = false;
    if (onDismissed) {
      onDismissed();
    }
  }

  function handleSave() {
    if (onSave) {
      onSave(values);
    }
    visible = false;
  }

  function handleRegisterField(key: string, valueGetter: () => any, isValidGetter: () => boolean) {
    validGetters.push(isValidGetter);
    valueGetters.push([key, valueGetter]);
  }
</script>


<Dialog visible={visible} onDismissed={handleDismissed}>
  <div class="form-dialog">
    {@render children()}
    <div class="button-bar">
      <button class="cancel" onclick={handleDismissed}>Cancel</button>
      <button onclick={handleSave} disabled={!isValid}>Save</button>
    </div>
  </div>
</Dialog>

<style>
.form-dialog {
  width: 100%;
}

.form-dialog label {
    font-size: 1em;
    font-weight: 600;
    margin-bottom: 4px;
    margin-top: 4px;
    color: #212121;
    display: block;
}

.form-dialog textarea, 
.form-dialog input[type="text"] {
    font-size: 1em;
    width: 100%;
    padding: 8px;
    margin-top: 2px;
    margin-bottom: 10px;
    border: 1px solid #bbb;
    border-radius: 6px;
    resize: vertical;
    box-sizing: border-box;
}

.form-dialog textarea {
    min-height: 70px;
    max-height: 180px;
    line-height: 1.3;
}

.button-bar {
    display: flex;
    flex-direction: row;
    gap: 12px;
    justify-content: flex-end;
}

.form-dialog button {
    font-size: 1.05em;
    padding: 8px 26px;
    border-radius: 8px;
    border: none;
    background: #1976d2;
    color: #fff;
    cursor: pointer;
    font-weight: 500;
    transition: background 0.2s;
}

.form-dialog button.cancel {
    background: #f3f3f3;
    color: #333;
    border: 1px solid #ddd;
}

.form-dialog button:active {
    background: #1561ad;
}
</style>

