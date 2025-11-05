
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
        root.innerHTML = `<style>
            #search-bar {
                background-color: #f0f0f0;
                border: 1px solid #ccc;
                border-radius: 5px;
                padding: 10px;
                position: relative;
            }
            #search-bar input {
                width: 100%;
                border: none;
                padding: 10px;
                font-size: 1.2em;
            }
            #search-bar .clear-button {
                opacity: 0.5;
                position: absolute;
                right: 10px;
                top: 50%;
                transform: translateY(-50%);
                height: calc(100% - 20px); /* 20px is the padding of the input */
                aspect-ratio: 1 / 1;
                font-size: 1.2em;
                font-weight: bold;
                color: #333;
                cursor: pointer;
                transition: opacity 0.3s ease;
                user-select: none;
                background: none;
                border: none;
            }
                
        </style>`;
        this.input = document.createElement('input');
        this.input.type = 'text';
        this.input.placeholder = 'Search';
        root.appendChild(this.input);
        this.clearButton = document.createElement('button');
        this.clearButton.classList.add('clear-button');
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