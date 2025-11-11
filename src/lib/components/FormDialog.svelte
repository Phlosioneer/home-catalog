<script lang="ts">
  import Dialog from "./Dialog.svelte";

  type FormFields = Record<string, { type: "text" | "textarea"; label: string }>;
  type FormValues = Record<string, string>;

  export let formFields: FormFields;
  export let onSave: (values: FormValues) => void;

  let dialogComponent: Dialog;
  let formValues: FormValues = {};
  let visible = false;

  export function show(initialValues: FormValues) {
    formValues = { ...initialValues };
    visible = true;
  }

  export function hide() {
    visible = false;
  }

  function handleSave(event: MouseEvent) {
    event.stopPropagation();
    onSave(formValues);
    hide();
  }

  function handleCancel(event: MouseEvent) {
    event.stopPropagation();
    hide();
  }
</script>

<Dialog bind:this={dialogComponent} bind:visible>
  <div class="form-dialog">
    {#each Object.entries(formFields) as [key, field]}
      <label for={key}>{field.label}</label>
      {#if field.type === "text"}
        <input id={key} type="text" bind:value={formValues[key]} />
      {:else if field.type === "textarea"}
        <textarea id={key} bind:value={formValues[key]}></textarea>
      {/if}
    {/each}
    
    <div class="button-bar">
      <button class="cancel" on:click={handleCancel}>Cancel</button>
      <button on:click={handleSave}>Save</button>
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

