import { Item, updateItemBoxCount, updateItemTotalCount, updateItemBorrowedCount, updateItemNameNotesAndKeywords } from "./database";
import { Counter } from "./counter";
import { Dialog, FormDialog } from "./dialog";

export class ItemEntry {
    public root: HTMLElement;
    public item: Item;

    private expandedVersion: ExpandedItemEntry;
    private collapsedVersion: CollapsedItemEntry;

    constructor(item: Item, root: HTMLElement) {
        this.root = root;
        this.item = item;
        root.innerHTML = `<style>
            .item-entry {
                display: flex;
                flex-direction: row;
            }
            .item-entry .indent {
                width: 50px;
            }
            .item-entry .hidden {
                display: none;
            }
            .item-entry .collapsed-version, 
            .item-entry .expanded-version {
                flex: 1;
            }
        </style>`;

        root.classList.add('item-entry');
        const indent = document.createElement('div');
        indent.classList.add('indent');
        root.appendChild(indent);
        const collapsedRoot = document.createElement('div');
        this.collapsedVersion = new CollapsedItemEntry(this, collapsedRoot);
        root.appendChild(collapsedRoot);
        const expandedRoot = document.createElement('div');
        expandedRoot.classList.add('hidden');
        this.expandedVersion = new ExpandedItemEntry(this, expandedRoot);
        root.appendChild(expandedRoot);

        collapsedRoot.addEventListener('click', (event: Event) => {
            event.stopPropagation();
            this.collapsedVersion.commitChanges();
            this.collapsedVersion.root.classList.toggle('hidden');
            this.expandedVersion.root.classList.toggle('hidden');
            this.expandedVersion.refresh();
        });
        expandedRoot.addEventListener('click', (event: Event) => {
            event.stopPropagation();
            this.expandedVersion.commitChanges();
            this.collapsedVersion.root.classList.toggle('hidden');
            this.expandedVersion.root.classList.toggle('hidden');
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
        root.innerHTML = `<style>
            .collapsed-version {
                display: grid;
                grid-template-columns: auto auto 1fr auto auto;
                grid-template-rows: auto auto 1fr auto;
                gap: 8px;
                cursor: pointer;
                padding: 12px 0;
                border-bottom: 1px solid #f0f0f0;
                transition: background-color 0.2s ease;
            }
            
            .collapsed-version:last-child {
                border-bottom: none;
            }
            
            .collapsed-version:hover {
                background-color: #fafafa;
            }
            
            .collapsed-version .name {
                grid-column: 1;
                grid-row: 1;
                font-size: 1.2em;
                font-weight: 500;
                text-align: left;
                color: #333;
            }
            
            .collapsed-version .borrow-quick-count {
                grid-column: 2;
                grid-row: 1;
                text-align: left;
                font-size: 0.9em;
                color: #666;
                padding: 2px 8px;
                background-color: #e3f2fd;
                border-radius: 12px;
                align-self: center;
            }
            
            .collapsed-version .notes-container {
                grid-column: 1 / 4;
                grid-row: 2 / 5;
                display: flex;
                flex-direction: column;
                gap: 8px;
            }
            
            .collapsed-version .box-count {
                grid-column: 4;
                grid-row: 1;
            }
            
            .collapsed-version .total-count {
                grid-column: 5;
                grid-row: 1;
            }
            
            .collapsed-version .short-notes {
                flex: 1;
                font-size: 0.95em;
                text-align: left;
                font-style: italic;
                color: #777;
            }

            .collapsed-version .hidden {
                display: none;
            }
        </style>`;

        root.classList.add('collapsed-version');
        this.nameElement = document.createElement('div');
        this.nameElement.classList.add('name');
        root.appendChild(this.nameElement);
        this.borrowQuickCountElement = document.createElement('div');
        this.borrowQuickCountElement.classList.add('borrow-quick-count');
        this.borrowQuickCountElement.innerText = parent.item.borrowedCount.toString();
        root.appendChild(this.borrowQuickCountElement);
        this.shortNotesElement = document.createElement('div');
        this.shortNotesElement.classList.add('short-notes');
        this.root.appendChild(this.shortNotesElement);
        this.boxCountElement = document.createElement('div');
        this.boxCountElement.classList.add('box-count');
        root.appendChild(this.boxCountElement);
        this.totalCountElement = document.createElement('div');
        this.totalCountElement.classList.add('total-count');
        root.appendChild(this.totalCountElement);

        this.refresh();
    }

    refresh() {
        this.nameElement.innerText = this.parent.item.name;
        this.shortNotesElement.innerText = this.parent.item.notes.split('\n')[0].substring(0, 50);

        const boxCount = this.parent.item.boxCount;
        if (boxCount > 0) {
            this.boxCountElement.innerText = `${boxCount} ${boxCount === 1 ? 'box' : 'boxes'}`;
            this.boxCountElement.classList.remove('hidden');
        } else {
            this.boxCountElement.classList.add('hidden');
        }
        
        // Force a "0 items" if there are no boxes and no total count.
        const totalCount = this.parent.item.totalCount;
        if (totalCount > 0 || boxCount === 0) {
            this.totalCountElement.innerText = `${totalCount} ${totalCount === 1 ? 'item' : 'items'}`;
            this.totalCountElement.classList.remove('hidden');
        } else {
            this.totalCountElement.classList.add('hidden');
        }

        if (this.parent.item.borrowedCount > 0) {
            this.borrowQuickCountElement.innerText = this.parent.item.borrowedCount.toString();
            this.borrowQuickCountElement.classList.remove('hidden');
        } else {
            this.borrowQuickCountElement.classList.add('hidden');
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
        root.innerHTML = `<style>
            .expanded-version {
                display: grid;
                grid-template-columns: auto auto 1fr auto;
                grid-template-rows: auto auto auto 1fr auto;
                gap: 8px;
                padding: 12px 0;
                cursor: pointer;
                border-bottom: 1px solid #f0f0f0;
                transition: background-color 0.2s ease;
            }
            
            .expanded-version:last-child {
                border-bottom: none;
            }
            
            .expanded-version:hover {
                background-color: #fafafa;
            }
            
            .expanded-version .name {
                grid-column: 1;
                grid-row: 1;
                font-size: 1.2em;
                font-weight: 500;
                text-align: left;
                color: #333;
            }
            
            .expanded-version .notes-container {
                grid-column: 1 / 4;
                grid-row: 2 / 6;
                display: flex;
                flex-direction: column;
                gap: 8px;
            }
            
            .expanded-version .box-counter {
                grid-column: 4;
                grid-row: 1;
            }
            
            .expanded-version .total-counter {
                grid-column: 4;
                grid-row: 2;
            }
            
            .expanded-version .borrowed-counter {
                grid-column: 4;
                grid-row: 3;
            }
            
            .expanded-version .edit-button {
                grid-column: 4;
                grid-row: 5;
                width: fit-content;
                justify-self: right;
                padding: 8px 16px;
                background-color: #28a745;
                color: white;
                border: none;
                border-radius: 6px;
                cursor: pointer;
                font-size: 0.9em;
                transition: background-color 0.2s ease;
            }
            
            .expanded-version .edit-button:hover {
                background-color: #218838;
            }
            
            .expanded-version .notes-container .notes {
                flex: 1;
                font-size: 0.95em;
                text-align: left;
                color: #555;
                line-height: 1.5;
                white-space: pre-wrap;
            }
            
            .expanded-version .notes-container .keywords {
                font-size: 0.8em;
                text-align: left;
                color: #999;
            }
        </style>`;

        root.classList.add('expanded-version');
        this.nameElement = document.createElement('div');
        this.nameElement.classList.add('name');
        this.nameElement.innerText = parent.item.name;
        root.appendChild(this.nameElement);
        const notesContainer = document.createElement('div');
        notesContainer.classList.add('notes-container');
        root.appendChild(notesContainer);
        this.notesElement = document.createElement('div');
        this.notesElement.classList.add('notes');
        this.notesElement.innerText = parent.item.notes;
        notesContainer.appendChild(this.notesElement);
        this.keywordsElement = document.createElement('div');
        this.keywordsElement.classList.add('keywords');
        this.keywordsElement.innerText = parent.item.keywords.join(', ');
        notesContainer.appendChild(this.keywordsElement);
        const boxCounterElement = document.createElement('div');
        boxCounterElement.classList.add('box-counter');
        root.appendChild(boxCounterElement);
        this.boxCounter = new Counter(parent.item.boxCount, 'box', 'boxes', boxCounterElement);
        this.boxCounter.value = parent.item.boxCount;
        const totalCounterElement = document.createElement('div');
        totalCounterElement.classList.add('total-counter');
        root.appendChild(totalCounterElement);
        this.totalCounter = new Counter(parent.item.totalCount, 'item', 'items', totalCounterElement);
        this.totalCounter.value = parent.item.totalCount;
        const borrowedCounterElement = document.createElement('div');
        borrowedCounterElement.classList.add('borrowed-counter');
        root.appendChild(borrowedCounterElement);
        this.borrowedCounter = new Counter(parent.item.borrowedCount, 'borrowed', 'borrowed', borrowedCounterElement);
        this.borrowedCounter.value = parent.item.borrowedCount;
        const editButtonElement = document.createElement('button');
        editButtonElement.classList.add('edit-button');
        editButtonElement.innerText = 'Edit';
        editButtonElement.addEventListener('click', this.onEditButtonClick.bind(this));
        root.appendChild(editButtonElement);
        const editDialogRoot = document.createElement('div');
        editDialogRoot.classList.add('hidden');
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