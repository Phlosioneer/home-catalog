
const COUNTER_UPDATE_DELAY = 1000;


export class Counter {
    public root: HTMLElement;
    public onValueChange: ((value: number) => void) | null;

    private minusButtonElement: HTMLButtonElement;
    private countElement: HTMLElement;
    private plusButtonElement: HTMLButtonElement;

    private updateTimeout: number | undefined;

    private _minValue: number;
    private _maxValue: number;
    private _value: number;
    private singularName: string;
    private pluralName: string;

    constructor(count: number, singularName: string, pluralName: string, root: HTMLElement) {
        this.root = root;
        this.singularName = singularName;
        this.pluralName = pluralName;
        this.onValueChange = null;
        this.updateTimeout = undefined;
        root.innerHTML = `<style>
            .counter {
                display: flex;
                flex-direction: row;
                align-items: center;
                gap: 4px;
            }
            
            .counter .minus-button,
            .counter .plus-button {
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
            
            .counter .minus-button:hover,
            .counter .plus-button:hover {
                background-color: #f0f0f0;
                border-color: #007bff;
                color: #007bff;
            }
            
            .counter .minus-button:active,
            .counter .plus-button:active {
                transform: scale(0.95);
            }
            
            .counter .minus-button.disabled,
            .counter .plus-button.disabled {
                opacity: 0.3;
                cursor: not-allowed;
                pointer-events: none;
            }
            
            .counter .count {
                flex: 1;
                text-align: center;
                justify-content: center;
                font-size: 1em;
                font-weight: 500;
                color: #555;
                padding: 0 8px;
                white-space: nowrap;
            }
        </style>`;
        root.classList.add('counter');
        this.minusButtonElement = document.createElement('button');
        this.minusButtonElement.classList.add('minus-button');
        this.minusButtonElement.innerText = '-';
        this.minusButtonElement.addEventListener('click', this.onMinusButtonClick.bind(this));
        root.appendChild(this.minusButtonElement);
        this.countElement = document.createElement('div');
        this.countElement.classList.add('count');
        this.countElement.innerText = `${count} ${count === 1 ? this.singularName : this.pluralName}`;
        root.appendChild(this.countElement);
        this.plusButtonElement = document.createElement('button');
        this.plusButtonElement.classList.add('plus-button');
        this.plusButtonElement.innerText = '+';
        this.plusButtonElement.addEventListener('click', this.onPlusButtonClick.bind(this));
        root.appendChild(this.plusButtonElement);
        this._minValue = 0;
        this._maxValue = Infinity;
        this._value = count;
    }

    get minValue(): number {
        return this._minValue;
    }
    get maxValue(): number {
        return this._maxValue;
    }
    get value(): number {
        return this._value;
    }

    set minValue(value: number) {
        this._minValue = value;
        this.update();
    }
    set maxValue(value: number) {
        this._maxValue = value;
        this.update();
    }
    set value(value: number) {
        this._value = value;
        this.update();
    }

    private update() {
        if (this._value <= this._minValue) {
            this.minusButtonElement.classList.add('disabled');
        } else {
            this.minusButtonElement.classList.remove('disabled');
        }
        if (this._value >= this._maxValue) {
            this.plusButtonElement.classList.add('disabled');
        } else {
            this.plusButtonElement.classList.remove('disabled');
        }
        this.countElement.innerText = `${this._value} ${this._value === 1 ? this.singularName : this.pluralName}`;
    }

    onMinusButtonClick(event: Event) {
        event.stopPropagation();
        if (this._value > this._minValue) {
            this.changeValue(-1);
        }
    }
    onPlusButtonClick(event: Event) {
        event.stopPropagation();
        if (this._value < this._maxValue) {
            this.changeValue(1);
        }
    }

    private changeValue(delta: number) {
        this._value += delta;
        this.update();
        if (this.onValueChange) {
            clearTimeout(this.updateTimeout);
            this.updateTimeout = setTimeout(this.handleDelayedUpdate, COUNTER_UPDATE_DELAY);
        }
    }

    private handleDelayedUpdate = () => {
        this.updateTimeout = undefined;
        if (this.onValueChange) {
            this.onValueChange(this._value);
        }
    };

    commitChanges() {
        if (this.updateTimeout !== undefined) {
            clearTimeout(this.updateTimeout);
            this.handleDelayedUpdate();
        }
    }
}
