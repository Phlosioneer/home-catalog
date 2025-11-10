import { Item, updateItemBoxCount, updateItemTotalCount, updateItemBorrowedCount, updateItemNameNotesAndKeywords } from "./database";
import { Counter } from "./counter";
import { Dialog, FormDialog } from "./dialog";
import styles from './item-entry.module.css';

export class ItemEntry {
    public root: HTMLElement;
    public item: Item;

    private expandedVersion: ExpandedItemEntry;
    private collapsedVersion: CollapsedItemEntry;

    constructor(item: Item, root: HTMLElement) {
        this.root = root;
        this.item = item;

        root.classList.add(styles['item-entry']);
        const indent = document.createElement('div');
        indent.classList.add(styles['indent']);
        root.appendChild(indent);
        const collapsedRoot = document.createElement('div');
        this.collapsedVersion = new CollapsedItemEntry(this, collapsedRoot);
        root.appendChild(collapsedRoot);
        const expandedRoot = document.createElement('div');
        expandedRoot.classList.add(styles['hidden']);
        this.expandedVersion = new ExpandedItemEntry(this, expandedRoot);
        root.appendChild(expandedRoot);

        collapsedRoot.addEventListener('click', (event: Event) => {
            event.stopPropagation();
            this.collapsedVersion.commitChanges();
            this.collapsedVersion.root.classList.toggle(styles['hidden']);
            this.expandedVersion.root.classList.toggle(styles['hidden']);
            this.expandedVersion.refresh();
        });
        expandedRoot.addEventListener('click', (event: Event) => {
            event.stopPropagation();
            this.expandedVersion.commitChanges();
            this.collapsedVersion.root.classList.toggle(styles['hidden']);
            this.expandedVersion.root.classList.toggle(styles['hidden']);
            this.collapsedVersion.refresh();
        });
        // Prevent event propagation to the parent.
        root.addEventListener('click', (event) => {
            event.stopPropagation();
        });
    }
}

class CollapsedItemEntry {
    public root: HTMLElement;
    public parent: ItemEntry;

    private nameElement: HTMLElement;
    private borrowQuickCountElement: HTMLElement;
    private shortNotesElement: HTMLElement;
    private boxCountElement: HTMLElement;
    private totalCountElement: HTMLElement;

    constructor(parent: ItemEntry, root: HTMLElement) {
        this.root = root;
        this.parent = parent;
        root.classList.add(styles['collapsed-version']);
        this.nameElement = document.createElement('div');
        this.nameElement.classList.add(styles['name']);
        root.appendChild(this.nameElement);
        this.borrowQuickCountElement = document.createElement('div');
        this.borrowQuickCountElement.classList.add(styles['borrow-quick-count']);
        this.borrowQuickCountElement.innerText = parent.item.borrowedCount.toString();
        root.appendChild(this.borrowQuickCountElement);
        this.shortNotesElement = document.createElement('div');
        this.shortNotesElement.classList.add(styles['short-notes']);
        this.root.appendChild(this.shortNotesElement);
        this.boxCountElement = document.createElement('div');
        this.boxCountElement.classList.add(styles['box-count']);
        root.appendChild(this.boxCountElement);
        this.totalCountElement = document.createElement('div');
        this.totalCountElement.classList.add(styles['total-count']);
        root.appendChild(this.totalCountElement);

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
    public root: HTMLElement;
    public parent: ItemEntry;

    private nameElement: HTMLElement;
    private notesElement: HTMLElement;
    private keywordsElement: HTMLElement;
    private boxCounter: Counter;
    private totalCounter: Counter;
    private borrowedCounter: Counter;
    private editDialog: FormDialog<{name: string, notes: string, keywords: string}>;

    constructor(parent: ItemEntry, root: HTMLElement) {
        this.root = root;
        this.parent = parent;
        root.classList.add(styles['expanded-version']);
        this.nameElement = document.createElement('div');
        this.nameElement.classList.add(styles['name']);
        this.nameElement.innerText = parent.item.name;
        root.appendChild(this.nameElement);
        const notesContainer = document.createElement('div');
        notesContainer.classList.add(styles['notes-container']);
        root.appendChild(notesContainer);
        this.notesElement = document.createElement('div');
        this.notesElement.classList.add(styles['notes']);
        this.notesElement.innerText = parent.item.notes;
        notesContainer.appendChild(this.notesElement);
        this.keywordsElement = document.createElement('div');
        this.keywordsElement.classList.add(styles['keywords']);
        this.keywordsElement.innerText = parent.item.keywords.join(', ');
        notesContainer.appendChild(this.keywordsElement);
        const boxCounterElement = document.createElement('div');
        boxCounterElement.classList.add(styles['box-counter']);
        root.appendChild(boxCounterElement);
        this.boxCounter = new Counter(parent.item.boxCount, 'box', 'boxes', boxCounterElement);
        this.boxCounter.value = parent.item.boxCount;
        const totalCounterElement = document.createElement('div');
        totalCounterElement.classList.add(styles['total-counter']);
        root.appendChild(totalCounterElement);
        this.totalCounter = new Counter(parent.item.totalCount, 'item', 'items', totalCounterElement);
        this.totalCounter.value = parent.item.totalCount;
        const borrowedCounterElement = document.createElement('div');
        borrowedCounterElement.classList.add(styles['borrowed-counter']);
        root.appendChild(borrowedCounterElement);
        this.borrowedCounter = new Counter(parent.item.borrowedCount, 'borrowed', 'borrowed', borrowedCounterElement);
        this.borrowedCounter.value = parent.item.borrowedCount;
        const editButtonElement = document.createElement('button');
        editButtonElement.classList.add(styles['edit-button']);
        editButtonElement.innerText = 'Edit';
        editButtonElement.addEventListener('click', this.onEditButtonClick.bind(this));
        root.appendChild(editButtonElement);
        const editDialogRoot = document.createElement('div');
        this.editDialog = new FormDialog<{name: string, notes: string, keywords: string}>(editDialogRoot, {
            name: { type: 'text', label: 'Name' },
            notes: { type: 'textarea', label: 'Notes' },
            keywords: { type: 'text', label: 'Keywords' },
        }, this.onDialogSave.bind(this));
        root.appendChild(editDialogRoot);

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