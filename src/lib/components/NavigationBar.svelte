<script lang="ts">
  import { goto } from "$app/navigation";

  let { currentPage }: {
    currentPage: string;
  } = $props();

</script>

<div class="navigation-bar">
  <div class="bar">
    <button class="home-button" onclick={() => goto("/home")}>Home</button>
    <span class="spacer"></span>
    <span class="title">{currentPage}</span>
    <span class="spacer"></span>
    <button class="settings-button" onclick={() => goto("/settings")}>Settings</button>
  </div>
</div>

<style>
.navigation-bar {
    height: var(--navigation-bar-height);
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
    height: var(--navigation-bar-height);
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
    height: 100%;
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

