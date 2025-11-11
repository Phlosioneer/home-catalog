import { Item, updateItemBoxCount, updateItemTotalCount, updateItemBorrowedCount, updateItemNameNotesAndKeywords } from "./database";
import { Counter } from "./counter";
import { FormDialog } from "./dialog";
import styles from './item-entry.module.css';

export class ItemEntry {
    public readonly root: HTMLElement;
    public item: Item;

    private expandedVersion: ExpandedItemEntry;
    private collapsedVersion: CollapsedItemEntry;

    constructor(item: Item) {
        this.root = document.createElement('div');
        this.root.classList.add(styles['item-entry']);
        this.item = item;
        const indent = document.createElement('div');
        indent.classList.add(styles['indent']);
        this.root.appendChild(indent);
        this.collapsedVersion = new CollapsedItemEntry(this);
        this.root.appendChild(this.collapsedVersion.root);
        this.expandedVersion = new ExpandedItemEntry(this);
        this.root.appendChild(this.expandedVersion.root);
        this.expandedVersion.root.classList.add(styles['hidden']);

        this.collapsedVersion.root.addEventListener('click', (event: Event) => {
            event.stopPropagation();
            this.collapsedVersion.commitChanges();
            this.collapsedVersion.root.classList.toggle(styles['hidden']);
            this.expandedVersion.root.classList.toggle(styles['hidden']);
            this.expandedVersion.refresh();
        });
        this.expandedVersion.root.addEventListener('click', (event: Event) => {
            event.stopPropagation();
            this.expandedVersion.commitChanges();
            this.collapsedVersion.root.classList.toggle(styles['hidden']);
            this.expandedVersion.root.classList.toggle(styles['hidden']);
            this.collapsedVersion.refresh();
        });
        // Prevent event propagation to the parent.
        this.root.addEventListener('click', (event) => {
            event.stopPropagation();
        });
    }
}

class CollapsedItemEntry {
    public readonly root: HTMLElement;
    public parent: ItemEntry;

    private nameElement: HTMLElement;
    private borrowQuickCountElement: HTMLElement;
    private shortNotesElement: HTMLElement;
    private boxCountElement: HTMLElement;
    private totalCountElement: HTMLElement;

    constructor(parent: ItemEntry) {
        this.root = document.createElement('div');
        this.root.classList.add(styles['collapsed-version']);
        this.parent = parent;
        this.nameElement = document.createElement('div');
        this.nameElement.classList.add(styles['name']);
        this.root.appendChild(this.nameElement);
        this.borrowQuickCountElement = document.createElement('div');
        this.borrowQuickCountElement.classList.add(styles['borrow-quick-count']);
        this.borrowQuickCountElement.innerText = parent.item.borrowedCount.toString();
        this.root.appendChild(this.borrowQuickCountElement);
        this.shortNotesElement = document.createElement('div');
        this.shortNotesElement.classList.add(styles['short-notes']);
        this.root.appendChild(this.shortNotesElement);
        this.boxCountElement = document.createElement('div');
        this.boxCountElement.classList.add(styles['box-count']);
        this.root.appendChild(this.boxCountElement);
        this.totalCountElement = document.createElement('div');
        this.totalCountElement.classList.add(styles['total-count']);
        this.root.appendChild(this.totalCountElement);

        this.refresh();
    }

    refresh() {
        this.nameElement.innerText = this.parent.item.name;
        this.shortNotesElement.innerText = this.parent.item.notes.split('\n')[0].substring(0, 50);

        const boxCount = this.parent.item.boxCount;
        if (boxCount > 0) {
            this.boxCountElement.innerText = `${boxCount} ${boxCount === 1 ? 'box' : 'boxes'}`;
            this.boxCountElement.classList.remove(styles['hidden']);
        } else {
            this.boxCountElement.classList.add(styles['hidden']);
        }
        
        // Force a "0 items" if there are no boxes and no total count.
        const totalCount = this.parent.item.totalCount;
        if (totalCount > 0 || boxCount === 0) {
            this.totalCountElement.innerText = `${totalCount} ${totalCount === 1 ? 'item' : 'items'}`;
            this.totalCountElement.classList.remove(styles['hidden']);
        } else {
            this.totalCountElement.classList.add(styles['hidden']);
        }

        if (this.parent.item.borrowedCount > 0) {
            this.borrowQuickCountElement.innerText = this.parent.item.borrowedCount.toString();
            this.borrowQuickCountElement.classList.remove(styles['hidden']);
        } else {
            this.borrowQuickCountElement.classList.add(styles['hidden']);
        }
        
    }

    commitChanges() {
        // Nothing to do.
    }
}

class ExpandedItemEntry {
    public readonly root: HTMLElement;
    public parent: ItemEntry;

    private nameElement: HTMLElement;
    private notesElement: HTMLElement;
    private keywordsElement: HTMLElement;
    private boxCounter: Counter;
    private totalCounter: Counter;
    private borrowedCounter: Counter;
    private editDialog: FormDialog<{name: string, notes: string, keywords: string}>;

    constructor(parent: ItemEntry) {
        this.root = document.createElement('div');
        this.root.classList.add(styles['expanded-version']);
        this.parent = parent;
        this.nameElement = document.createElement('div');
        this.nameElement.classList.add(styles['name']);
        this.nameElement.innerText = parent.item.name;
        this.root.appendChild(this.nameElement);
        const notesContainer = document.createElement('div');
        notesContainer.classList.add(styles['notes-container']);
        this.root.appendChild(notesContainer);
        this.notesElement = document.createElement('div');
        this.notesElement.classList.add(styles['notes']);
        this.notesElement.innerText = parent.item.notes;
        notesContainer.appendChild(this.notesElement);
        this.keywordsElement = document.createElement('div');
        this.keywordsElement.classList.add(styles['keywords']);
        this.keywordsElement.innerText = parent.item.keywords.join(', ');
        notesContainer.appendChild(this.keywordsElement);
        
        this.boxCounter = new Counter(parent.item.boxCount, 'box', 'boxes');
        this.boxCounter.root.classList.add(styles['box-counter']);
        this.root.appendChild(this.boxCounter.root);
        this.boxCounter.value = parent.item.boxCount;

        this.totalCounter = new Counter(parent.item.totalCount, 'item', 'items');
        this.totalCounter.root.classList.add(styles['total-counter']);
        this.root.appendChild(this.totalCounter.root);
        this.totalCounter.value = parent.item.totalCount;

        this.borrowedCounter = new Counter(parent.item.borrowedCount, 'borrowed', 'borrowed');
        this.borrowedCounter.root.classList.add(styles['borrowed-counter']);
        this.root.appendChild(this.borrowedCounter.root);

        const editButtonElement = document.createElement('button');
        editButtonElement.classList.add(styles['edit-button']);
        editButtonElement.innerText = 'Edit';
        editButtonElement.addEventListener('click', this.onEditButtonClick.bind(this));
        this.root.appendChild(editButtonElement);
        this.editDialog = new FormDialog<{name: string, notes: string, keywords: string}>({
            name: { type: 'text', label: 'Name' },
            notes: { type: 'textarea', label: 'Notes' },
            keywords: { type: 'text', label: 'Keywords' },
        }, this.onDialogSave.bind(this));
        this.root.appendChild(this.editDialog.root);

        this.boxCounter.onValueChange = this.onBoxCounterValueChange.bind(this);
        this.totalCounter.onValueChange = this.onTotalCounterValueChange.bind(this);
        this.borrowedCounter.onValueChange = this.onBorrowedCounterValueChange.bind(this);
        this.borrowedCounter.maxValue = Math.max(parent.item.totalCount, parent.item.boxCount);

        this.refresh();
    }

    refresh() {
        this.nameElement.innerText = this.parent.item.name;
        this.notesElement.innerText = this.parent.item.notes;
        this.keywordsElement.innerText = this.parent.item.keywords.join(', ');
        this.boxCounter.value = this.parent.item.boxCount;
        this.totalCounter.value = this.parent.item.totalCount;
        this.borrowedCounter.value = this.parent.item.borrowedCount;
        
        this.borrowedCounter.maxValue = Math.max(this.parent.item.totalCount, this.parent.item.boxCount);
    }

    onEditButtonClick(event: Event) {
        event.stopPropagation();
        this.editDialog.show({
            name: this.parent.item.name,
            notes: this.parent.item.notes,
            keywords: this.parent.item.keywords.join(' '),
        });
    }

    onBoxCounterValueChange(value: number) {
        this.parent.item.boxCount = value;
        updateItemBoxCount(this.parent.item);
        this.refresh();
    }
    onTotalCounterValueChange(value: number) {
        this.parent.item.totalCount = value;
        updateItemTotalCount(this.parent.item);
        this.refresh();
    }
    onBorrowedCounterValueChange(value: number) {
        this.parent.item.borrowedCount = value;
        updateItemBorrowedCount(this.parent.item);
        this.refresh();
    }

    onDialogSave(values: {name: string, notes: string, keywords: string}) {
        this.parent.item.name = values.name;
        this.parent.item.notes = values.notes;
        this.parent.item.keywords = values.keywords.split(/[ \t,]+/).filter(k => k.length > 0);
        updateItemNameNotesAndKeywords(this.parent.item);
        this.refresh();
    }

    commitChanges() {
        this.boxCounter.commitChanges();
        this.totalCounter.commitChanges();
        this.borrowedCounter.commitChanges();
        this.editDialog.hide();
    }
}