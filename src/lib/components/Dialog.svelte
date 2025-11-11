<script lang="ts">
  export let visible = false;
  export let onDismissed: (() => void) | null = null;

  export function show() {
    visible = true;
  }

  export function hide() {
    visible = false;
  }

  function handleBackdropClick(event: MouseEvent) {
    event.stopPropagation();
    if (event.target === event.currentTarget) {
      hide();
      if (onDismissed) {
        onDismissed();
      }
    }
  }
</script>

{#if visible}
<div role="dialog" class="dialog" on:click={handleBackdropClick}>
  <div class="modal-content">
    <slot />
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

