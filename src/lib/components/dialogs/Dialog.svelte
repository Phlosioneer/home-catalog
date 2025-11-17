<script lang="ts">
  import type { Snippet } from "svelte";
  let { visible = false, onDismissed = null, children }: {
    visible?: boolean;
    onDismissed: (() => void) | null;
    children: Snippet<[]>;
  } = $props();

  function handleBackdropClick(event: MouseEvent) {
    event.stopPropagation();
    /* Only hide the dialog if the backdrop is clicked, not if a child element is clicked. */
    if (event.target === event.currentTarget) {
      visible = false;
      if (onDismissed) {
        onDismissed();
      }
    }
  }
</script>

{#if visible}
<div class="dialog" onclick={handleBackdropClick}>
  <div class="modal-content">
    {@render children()}
  </div>
</div>
{/if}

<style>
.dialog {
    position: fixed;
    top: 0;
    left: 0;
    width: 100vw;
    height: 100vh;
    background-color: rgba(0, 0, 0, 0.5);
    z-index: 1000;
    display: flex;
    align-items: center;
    justify-content: center;
}

.modal-content {
    background: #fff;
    border-radius: 14px;
    padding: 24px 16px 16px 16px;
    max-width: 95vw;
    min-width: 0;
    width: 95vw;
    box-sizing: border-box;
    display: flex;
    flex-direction: column;
    gap: 16px;
    box-shadow: 0 2px 24px rgba(0,0,0,0.18);
}
</style>

