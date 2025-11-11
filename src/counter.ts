import styles from './counter.module.css';
const COUNTER_UPDATE_DELAY = 3000;


export class Counter {
    public readonly root: HTMLElement;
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

    constructor(count: number, singularName: string, pluralName: string) {
        this.root = document.createElement('div');
        this.root.classList.add(styles['counter']);
        this.singularName = singularName;
        this.pluralName = pluralName;
        this.onValueChange = null;
        this.updateTimeout = undefined;
        this.minusButtonElement = document.createElement('button');
        this.minusButtonElement.classList.add(styles['minus-button']);
        this.minusButtonElement.innerText = '-';
        this.minusButtonElement.addEventListener('click', this.onMinusButtonClick.bind(this));
        this.root.appendChild(this.minusButtonElement);
        this.countElement = document.createElement('div');
        this.countElement.classList.add(styles['count']);
        this.countElement.innerText = `${count} ${count === 1 ? this.singularName : this.pluralName}`;
        this.root.appendChild(this.countElement);
        this.plusButtonElement = document.createElement('button');
        this.plusButtonElement.classList.add(styles['plus-button']);
        this.plusButtonElement.innerText = '+';
        this.plusButtonElement.addEventListener('click', this.onPlusButtonClick.bind(this));
        this.root.appendChild(this.plusButtonElement);
        this.root.addEventListener('focusout', this.commitChanges.bind(this));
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
            this.minusButtonElement.classList.add(styles['disabled']);
        } else {
            this.minusButtonElement.classList.remove(styles['disabled']);
        }
        if (this._value >= this._maxValue) {
            this.plusButtonElement.classList.add(styles['disabled']);
        } else {
            this.plusButtonElement.classList.remove(styles['disabled']);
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
            this.root.classList.add(styles['uncommitted-changes']);
        }
    }

    private handleDelayedUpdate = () => {
        this.updateTimeout = undefined;
        if (this.onValueChange) {
            this.onValueChange(this._value);
        }
        this.root.classList.remove(styles['uncommitted-changes']);
    };

    commitChanges() {
        if (this.updateTimeout !== undefined) {
            clearTimeout(this.updateTimeout);
            this.handleDelayedUpdate();
        }
    }
}
