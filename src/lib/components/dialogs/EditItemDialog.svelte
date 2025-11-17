<script lang="ts">
    import TextAreaFormField from "../form-components/TextAreaFormField.svelte";
    import TextLineFormField from "../form-components/TextLineFormField.svelte";
    import FormDialog from "./FormDialog.svelte";
    import type { Item } from "$lib/database";
    import type { Snippet } from "svelte";

    let { item, onSave, onDismissed, visible, children }: {
        item: Item;
        onSave?: (name: string, notes: string, keywords: string[], rawValues: Record<string, string>) => void;
        onDismissed?: () => void;
        visible: boolean;
        children?: Snippet<[]>;
    } = $props();

    function handleSave(rawValues: Record<string, string>) {
        if (onSave) {
            const keywords = (rawValues.keywords ?? "").split(/[ \t,]+/)
                .filter(k => k.length > 0)
                .map(k => k.trim());
            const name = rawValues.name.trim();
            const notes = rawValues.notes.trim();
            onSave(name, notes, keywords, rawValues);
        }
    }

</script>

<FormDialog onSave={handleSave} onDismissed={onDismissed} visible={visible}>
    <TextLineFormField key="name" label="Name" value={item.name} canBeEmpty={false} />
    <TextAreaFormField key="notes" label="Notes" value={item.notes} />
    <TextLineFormField key="keywords" label="Keywords" value={item.keywords.join(" ")} />
    {#if children}
        {@render children()}
    {/if}
</FormDialog>

