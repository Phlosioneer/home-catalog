import { Item, updateItemBoxCount, updateItemTotalCount, updateItemBorrowedCount, updateItemNameNotesAndKeywords } from "./database";
import { Counter } from "./counter";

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
    private editDialog: EditItemDialog;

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
        this.editDialog = new EditItemDialog(parent.item, editDialogRoot, this.onDialogSave.bind(this));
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
        this.editDialog.show();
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

    onDialogSave() {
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

class EditItemDialog {
    public root: HTMLElement;
    private modalContent: HTMLDivElement;
    private nameInput: HTMLInputElement;
    private notesInput: HTMLTextAreaElement;
    private keywordsInput: HTMLInputElement;
    private saveButton: HTMLButtonElement;
    private cancelButton: HTMLButtonElement;
    private onSave: () => void;
    private item: Item;

    constructor(item: Item, root: HTMLElement, onSave: () => void) {
        this.root = root;
        this.onSave = onSave;
        this.item = item;
        
        root.innerHTML = `
        <style>
            .edit-item-dialog {
                position: fixed;
                top: 0;
                left: 0;
                width: 100vw;
                height: 100vh;
                background-color: rgba(0, 0, 0, 0.5);
                z-index: 1000;
                display: flex;
                align-items: center;
                justify-content: center;
            }
            .edit-item-dialog.hidden {
                display: none;
            }
            .edit-item-dialog .modal-content {
                background: #fff;
                border-radius: 14px;
                padding: 24px 16px 16px 16px;
                max-width: 95vw;
                min-width: 0;
                width: 95vw;
                box-sizing: border-box;
                display: flex;
                flex-direction: column;
                gap: 16px;
                box-shadow: 0 2px 24px rgba(0,0,0,0.18);
            }
            .edit-item-dialog label {
                font-size: 1em;
                font-weight: 600;
                margin-bottom: 4px;
                margin-top: 4px;
                color: #212121;
                display: block;
            }
            .edit-item-dialog textarea, 
            .edit-item-dialog input[type="text"] {
                font-size: 1em;
                width: 100%;
                padding: 8px;
                margin-top: 2px;
                margin-bottom: 10px;
                border: 1px solid #bbb;
                border-radius: 6px;
                resize: vertical;
                box-sizing: border-box;
            }
            .edit-item-dialog textarea {
                min-height: 70px;
                max-height: 180px;
                line-height: 1.3;
            }
            .edit-item-dialog .button-bar {
                display: flex;
                flex-direction: row;
                gap: 12px;
                justify-content: flex-end;
            }
            .edit-item-dialog button {
                font-size: 1.05em;
                padding: 8px 26px;
                border-radius: 8px;
                border: none;
                background: #1976d2;
                color: #fff;
                cursor: pointer;
                font-weight: 500;
                transition: background 0.2s;
            }
            .edit-item-dialog button.cancel {
                background: #f3f3f3;
                color: #333;
                border: 1px solid #ddd;
            }
            .edit-item-dialog button:active {
                background: #1561ad;
            }
        </style>
        `;

        root.classList.add('edit-item-dialog', 'hidden');

        // Modal content container
        this.modalContent = document.createElement('div');
        this.modalContent.classList.add('modal-content');
        root.appendChild(this.modalContent);

        // Name field
        const nameLabel = document.createElement('label');
        nameLabel.setAttribute('for', 'edit-name');
        nameLabel.innerText = 'Name:';
        this.modalContent.appendChild(nameLabel);

        this.nameInput = document.createElement('input');
        this.nameInput.id = 'edit-name';
        this.nameInput.type = 'text';
        this.nameInput.placeholder = 'Enter item name';
        this.nameInput.value = item.name;
        this.modalContent.appendChild(this.nameInput);

        // Notes field
        const notesLabel = document.createElement('label');
        notesLabel.setAttribute('for', 'edit-notes');
        notesLabel.innerText = 'Notes:';
        this.modalContent.appendChild(notesLabel);

        this.notesInput = document.createElement('textarea');
        this.notesInput.id = 'edit-notes';
        this.notesInput.placeholder = 'Enter notes about the item...';
        this.notesInput.value = item.notes;
        this.modalContent.appendChild(this.notesInput);

        // Keywords field
        const keywordsLabel = document.createElement('label');
        keywordsLabel.setAttribute('for', 'edit-keywords');
        keywordsLabel.innerText = 'Keywords:';
        this.modalContent.appendChild(keywordsLabel);

        this.keywordsInput = document.createElement('input');
        this.keywordsInput.id = 'edit-keywords';
        this.keywordsInput.type = 'text';
        this.keywordsInput.placeholder = 'Space-separated keywords';
        this.keywordsInput.value = item.keywords.join(' ');
        this.modalContent.appendChild(this.keywordsInput);

        // Button bar
        const buttonBar = document.createElement('div');
        buttonBar.classList.add('button-bar');
        this.saveButton = document.createElement('button');
        this.saveButton.type = 'button';
        this.saveButton.innerText = 'Save';

        this.cancelButton = document.createElement('button');
        this.cancelButton.type = 'button';
        this.cancelButton.innerText = 'Cancel';
        this.cancelButton.classList.add('cancel');

        buttonBar.appendChild(this.cancelButton);
        buttonBar.appendChild(this.saveButton);
        this.modalContent.appendChild(buttonBar);

        // Hide dialog when clicking outside modal content
        root.addEventListener('click', (event) => {
            // Prevent event propagation to the parent unconditionally..
            event.stopPropagation();

            // Hide the dialog if the user clicks outside the modal content.
            if (event.target === root) {
                this.hide();
            }
        });

        // Cancel button behavior
        this.cancelButton.addEventListener('click', (event) => {
            event.stopPropagation();
            this.hide();
        });

        // Save button callback. You can replace this.onSave externally as needed.
        this.saveButton.addEventListener('click', (event) => {
            event.stopPropagation();
            // Update the item with the new values.
            this.item.name = this.nameInput.value;
            this.item.notes = this.notesInput.value;
            this.item.keywords = this.keywordsInput.value.split(/[ \t,]+/).filter(k => k.length > 0);
            this.onSave();
            this.hide();
        });
    }

    show() {
        // Refresh the input values from the item.
        this.nameInput.value = this.item.name;
        this.notesInput.value = this.item.notes;
        this.keywordsInput.value = this.item.keywords.join(' ');
        this.root.classList.remove('hidden');
    }

    hide() {
        this.root.classList.add('hidden');
    }
}