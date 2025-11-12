<script lang="ts">

  let { currentMessage = null, currentMessageDuration = null }: {
    currentMessage?: string | null;
    currentMessageDuration?: number | null;
  } = $props();

  // Not part of $state. It's set by the $effect, and effects can't modify $state.
  let messageTimeout: ReturnType<typeof setTimeout> | undefined;
  // This effect ONLY has to manage the timeout. It doesn't need to manage the visibility.
  $effect(() => {
    clearTimeout(messageTimeout);
    if (currentMessage && currentMessageDuration !== null) {
      messageTimeout = setTimeout(handleMessageTimeout, currentMessageDuration);
    }
  });

  const handleMessageTimeout = () => {
    currentMessage = null;
    currentMessageDuration = null;
  };

</script>

<div class="message-bar" class:visible={currentMessage !== null}>
  <div class="message">{currentMessage}</div>
</div>

<style>
.message-bar {
    position: fixed;
    bottom: 0;
    left: 0;
    right: 0;
    top: var(--navigation-bar-height);
    height: 50px;
    transform: translateY(-100%);
    transition: transform 0.3s ease;
    background-color: green;
    padding: 10px;
    box-sizing: border-box;
    z-index: 1;
}

.message-bar.visible {
    transform: translateY(0);
}

.message {
    height: 100%;
    width: 100%;
    font-size: 1.2em;
    font-weight: bold;
    text-align: center;
    color: white;
}
</style>

