<script lang="ts">
  import { onMount } from "svelte";
  import type NavigationBar from "./NavigationBar.svelte";

  export let navigationBar: NavigationBar | null = null;

  let visible = false;
  let message = "";
  let messageTimeout: ReturnType<typeof setTimeout> | undefined;
  let topPosition = "0px";

  onMount(() => {
    if (navigationBar) {
      topPosition = `${navigationBar.getBarHeight()}px`;
    }
  });

  export function show(msg: string, timeout: number | null = null) {
    clearTimeout(messageTimeout);
    messageTimeout = undefined;
    if (timeout !== null) {
      messageTimeout = setTimeout(() => {
        visible = false;
      }, timeout);
    }
    visible = true;
    message = msg;
  }

  export function hide() {
    clearTimeout(messageTimeout);
    messageTimeout = undefined;
    visible = false;
  }
</script>

<div class="message-bar" class:visible style="top: {topPosition}">
  <div class="message">{message}</div>
</div>

<style>
.message-bar {
    position: fixed;
    bottom: 0;
    left: 0;
    right: 0;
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

