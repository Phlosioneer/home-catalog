<script lang="ts">
  let { value, minValue = 0, maxValue = Infinity, singularName, pluralName, onValueChange, isUncommitted } = $props<{
    value: number;
    minValue?: number;
    maxValue?: number;
    singularName: string;
    pluralName: string;
    onValueChange: (value: number) => void;
    isUncommitted: boolean;
  }>();

  function onMinusButtonClick(event: MouseEvent) {
    event.stopPropagation();
    if (value > minValue) {
      onValueChange(value - 1);
    }
  }

  function onPlusButtonClick(event: MouseEvent) {
    event.stopPropagation();
    if (value < maxValue) {
      onValueChange(value + 1);
    }
  }
</script>

<div class="counter" class:uncommitted-changes={isUncommitted}>
  <button 
    class="minus-button" 
    class:disabled={value <= minValue}
    onclick={onMinusButtonClick}
  >-</button>
  <div class="count">{value} {value === 1 ? singularName : pluralName}</div>
  <button 
    class="plus-button" 
    class:disabled={value >= maxValue}
    onclick={onPlusButtonClick}
  >+</button>
</div>

<style>
.counter {
    display: flex;
    flex-direction: row;
    align-items: center;
    gap: 4px;
}

.minus-button,
.plus-button {
    display: block;
    width: 40px;
    height: 40px;
    align-items: center;
    justify-content: center;
    font-size: 1.4em;
    font-weight: 600;
    border: 2px solid #ddd;
    border-radius: 8px;
    background-color: #fff;
    color: #333;
    cursor: pointer;
    transition: all 0.2s ease;
    user-select: none;
}

.minus-button:hover,
.plus-button:hover {
    background-color: #f0f0f0;
    border-color: #007bff;
    color: #007bff;
}

.minus-button:active,
.plus-button:active {
    transform: scale(0.95);
}

.minus-button.disabled,
.plus-button.disabled {
    opacity: 0.3;
    cursor: not-allowed;
    pointer-events: none;
}

.count {
    flex: 1;
    text-align: center;
    justify-content: center;
    font-size: 1em;
    font-weight: 500;
    color: #555;
    padding: 0 8px;
    white-space: nowrap;
}

.uncommitted-changes .count {
    color: #8c0f02;
}
</style>

