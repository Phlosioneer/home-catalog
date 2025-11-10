import styles from './search-bar.module.css';

// In milliseconds.
const SEARCH_DELAY = 500;

export class SearchBar {
    private root: HTMLElement;
    private input: HTMLInputElement;
    private clearButton: HTMLButtonElement;
    private searchTimeout: number | undefined;

    constructor(root: HTMLElement) {
        this.root = root;
        this.searchTimeout = undefined;
        this.input = document.createElement('input');
        this.input.type = 'text';
        this.input.placeholder = 'Search';
        root.appendChild(this.input);
        this.clearButton = document.createElement('button');
        this.clearButton.classList.add(styles['clear-button']);
        this.clearButton.innerHTML = 'X';
        root.appendChild(this.clearButton);
        this.input.addEventListener('input', this.onInput.bind(this));
        this.clearButton.addEventListener('click', this.onClear.bind(this));
    }

    private onInput(event: Event) {
        clearTimeout(this.searchTimeout);
        this.searchTimeout = setTimeout(() => {
            console.log("search bar input", this.input.value);
            this.searchTimeout = undefined;
        }, SEARCH_DELAY);
    }

    private onClear(event: Event) {
        this.input.value = '';
        clearTimeout(this.searchTimeout);
        this.searchTimeout = undefined;
    }
}