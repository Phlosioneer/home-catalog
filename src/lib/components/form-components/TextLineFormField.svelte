<script lang="ts">
  import { registerField } from "../dialogs/FormDialog.svelte";
  
  let { key, label, value, canBeEmpty = true, isValid = $bindable(true) }: {
    key: string;
    label: string;
    value: string;
    canBeEmpty?: boolean;
    isValid?: boolean;
  } = $props();

  const id = $props.id();

  function onInput(event: Event) {
    isValid = (event.target as HTMLInputElement).value.trim().length > 0 || canBeEmpty;
  }

  registerField(key, () => value, () => isValid);
</script>

<label class="text-line-label" for={id}>{label}</label>
<input class="text-line-input" type="text" id={id} bind:value={value} required={!canBeEmpty} oninput={onInput} />

<style>
.text-line-label {
  font-size: 1em;
  font-weight: 600;
  margin-bottom: 4px;
  margin-top: 4px;
  color: #212121;
  display: block;
}
.text-line-input {
  font-size: 1em;
  width: 100%;
  padding: 8px;
  margin-top: 2px;
  margin-bottom: 10px;
  border: 1px solid #bbb;
  border-radius: 6px;
  resize: vertical;
  box-sizing: border-box;

  &:invalid {
      border-color: red;
  }
}
</style>