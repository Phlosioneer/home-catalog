<script lang="ts">
  import { goto } from "$app/navigation";

  export let currentPage: string;

  let barElement: HTMLDivElement;

  export function getBarHeight(): number {
    return barElement?.clientHeight ?? 0;
  }
</script>

<div class="navigation-bar">
  <div class="bar" bind:this={barElement}>
    <button class="home-button" on:click={() => goto("/")}>Home</button>
    <span class="spacer"></span>
    <span class="title">{currentPage}</span>
    <span class="spacer"></span>
    <button class="settings-button" on:click={() => goto("/settings")}>Settings</button>
  </div>
</div>

<style>
.navigation-bar {
    height: 50px;
    width: 100%;
}

.bar {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    display: flex;
    flex-direction: row;
    justify-content: space-between;
    align-items: center;
    background-color: #f0f0f0;
    z-index: 1000;
}

button {
    margin: 0;
    padding: 10px 20px;
    border: 1px solid black;
    border-top: none;
    border-radius: 0;
    background-color: #f0f0f0;
    color: #333;
    cursor: pointer;
    font-size: 1.2em;
}

button:hover {
    background-color: #e0e0e0;
}

button:active {
    background-color: #d0d0d0;
}

.spacer {
    flex: 1;
}

button:first-child {
    border-left: none;
}

button:last-child {
    border-right: none;
}

.title {
    font-size: 1.2em;
    font-weight: bold;
    text-align: center;
}
</style>

