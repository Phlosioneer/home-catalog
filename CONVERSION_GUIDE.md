# Component Conversion Guide

This guide shows how each original TypeScript component class was converted to a Svelte component.

## Pattern: Class-based Component → Svelte Component

### Before (TypeScript Class):
```typescript
export class MyComponent {
    public readonly root: HTMLElement;
    private myValue: string;
    
    constructor(initialValue: string) {
        this.root = document.createElement('div');
        this.myValue = initialValue;
        this.render();
    }
    
    private render() {
        this.root.innerHTML = `<span>${this.myValue}</span>`;
    }
    
    setValue(value: string) {
        this.myValue = value;
        this.render();
    }
}
```

### After (Svelte Component):
```svelte
<script lang="ts">
  export let initialValue: string;
  let myValue = initialValue;
  
  export function setValue(value: string) {
    myValue = value;
  }
</script>

<div>
  <span>{myValue}</span>
</div>
```

## Key Conversions

### 1. State Management

**Before**: Manual property updates + re-render
```typescript
this.count = 5;
this.update();
```

**After**: Reactive assignments
```svelte
count = 5; // Automatically triggers re-render
```

### 2. Event Handlers

**Before**: `addEventListener`
```typescript
button.addEventListener('click', this.handleClick.bind(this));
```

**After**: Inline event directives
```svelte
<button on:click={handleClick}>Click</button>
```

### 3. Conditional Rendering

**Before**: Manual DOM manipulation
```typescript
if (condition) {
    element.classList.remove('hidden');
} else {
    element.classList.add('hidden');
}
```

**After**: Conditional blocks
```svelte
{#if condition}
  <div>Content</div>
{/if}
```

### 4. List Rendering

**Before**: Loop and append
```typescript
items.forEach(item => {
    const el = new ItemComponent(item);
    container.appendChild(el.root);
});
```

**After**: Each blocks
```svelte
{#each items as item (item.id)}
  <ItemComponent {item} />
{/each}
```

### 5. CSS

**Before**: CSS Modules with imports
```typescript
import styles from './component.module.css';
element.classList.add(styles['my-class']);
```

**After**: Scoped styles in component
```svelte
<style>
  .my-class {
    /* styles */
  }
</style>
```

### 6. Props/Exports

**Before**: Constructor parameters
```typescript
constructor(public value: number, public callback: () => void) {}
```

**After**: Exported variables
```svelte
<script lang="ts">
  export let value: number;
  export let callback: () => void;
</script>
```

### 7. Public Methods

**Before**: Class methods
```typescript
public show() {
    this.visible = true;
    this.update();
}
```

**After**: Exported functions
```svelte
<script lang="ts">
  export function show() {
    visible = true;
  }
</script>
```

### 8. Component Refs

**Before**: Store instance reference
```typescript
const counter = new Counter(0, 'item', 'items');
counter.setValue(5);
```

**After**: Bind component instance
```svelte
<Counter bind:this={counter} />
<button on:click={() => counter.setValue(5)}>Set</button>
```

## Navigation Changes

### Before: Window location
```typescript
window.location.href = '/settings.html';
```

### After: SvelteKit navigation
```typescript
import { goto } from '$app/navigation';
goto('/settings');
```

## URL Parameters

### Before: URLSearchParams
```typescript
const params = new URLSearchParams(window.location.search);
const id = params.get('id');
```

### After: Page store
```typescript
import { page } from '$app/stores';
$: id = $page.url.searchParams.get('id');
```

## Async Data Loading

### Before: Promise callback
```typescript
getLocations().then(locations => {
    this.setLocations(locations);
});
```

### After: Reactive statements
```svelte
<script lang="ts">
  $: locationPromise = getLocations();
</script>

{#await locationPromise}
  <p>Loading...</p>
{:then locations}
  {#each locations as location}
    <Location {location} />
  {/each}
{/await}
```

## Two-Way Binding

### Before: Manual event listeners
```typescript
input.addEventListener('input', (e) => {
    this.value = (e.target as HTMLInputElement).value;
});
```

### After: Bind directive
```svelte
<input bind:value={myValue} />
```

## Tips

1. **Reactivity**: Use `$:` for computed values and side effects
2. **Component Communication**: Use props down, events up
3. **Stores**: For shared state across components
4. **Actions**: For reusable DOM logic
5. **Transitions**: Built-in animations with `transition:fade` etc.

## Common Patterns

### Debounced Input
```svelte
<script lang="ts">
  let value = "";
  let timeout: ReturnType<typeof setTimeout>;
  
  function handleInput() {
    clearTimeout(timeout);
    timeout = setTimeout(() => {
      console.log("Debounced:", value);
    }, 500);
  }
</script>

<input bind:value on:input={handleInput} />
```

### Toggle State
```svelte
<script lang="ts">
  let expanded = false;
</script>

<div on:click={() => expanded = !expanded}>
  {#if expanded}
    <ExpandedView />
  {:else}
    <CollapsedView />
  {/if}
</div>
```

### Lifecycle
```svelte
<script lang="ts">
  import { onMount, onDestroy } from 'svelte';
  
  onMount(() => {
    console.log('Component mounted');
    return () => {
      console.log('Cleanup');
    };
  });
  
  onDestroy(() => {
    console.log('Component destroyed');
  });
</script>
```

