
export class Dialog {
    public root: HTMLElement;
    public contentElement: HTMLDivElement;
    private onDismissed: (() => void) | null;

    constructor(root: HTMLElement, onDismissed: (() => void) | null = null) {
        this.onDismissed = onDismissed;
        this.root = root;
        root.innerHTML = `<style>
            .dialog {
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
            .dialog.hidden {
                display: none;
            }
            .dialog .modal-content {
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
        </style>`;

        this.root.classList.add('dialog', 'hidden');
        this.contentElement = document.createElement('div');
        this.contentElement.classList.add('modal-content');
        this.root.appendChild(this.contentElement);

        // Hide the dialog when clicking outside the modal content.
        this.root.addEventListener('click', (event) => {
            event.stopPropagation();
            if (event.target === this.root) {
                this.hide();
                if (this.onDismissed) {
                    this.onDismissed();
                }
            }
        });
    }

    show() {
        this.root.classList.remove('hidden');
    }

    hide() {
        this.root.classList.add('hidden');
    }
}

export class FormDialog<T extends Record<string, string>> {
    public root: HTMLElement;
    private parent: Dialog;
    private modalContent: HTMLDivElement;
    private saveButton: HTMLButtonElement;
    private cancelButton: HTMLButtonElement;
    private onSave: (values: T) => void;
    private formFields: {[key in keyof T]: HTMLInputElement | HTMLTextAreaElement};
    
    constructor(root: HTMLElement, formFields: {[key in keyof T]: {type: "text" | "textarea", label: string}}, onSave: (values: T) => void) {
        this.root = root;
        this.onSave = onSave;

        this.parent = new Dialog(root, () => {});
        this.modalContent = this.parent.contentElement;
        this.modalContent.classList.add('form-dialog');
        
        this.modalContent.innerHTML = `
        <style>
            .form-dialog label {
                font-size: 1em;
                font-weight: 600;
                margin-bottom: 4px;
                margin-top: 4px;
                color: #212121;
                display: block;
            }
            .form-dialog textarea, 
            .form-dialog input[type="text"] {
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
            .form-dialog textarea {
                min-height: 70px;
                max-height: 180px;
                line-height: 1.3;
            }
            .form-dialog .button-bar {
                display: flex;
                flex-direction: row;
                gap: 12px;
                justify-content: flex-end;
            }
            .form-dialog button {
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
            .form-dialog button.cancel {
                background: #f3f3f3;
                color: #333;
                border: 1px solid #ddd;
            }
            .form-dialog button:active {
                background: #1561ad;
            }
        </style>
        `;

        this.formFields = Object.fromEntries(Object.entries(formFields).map(([key, field]) => {
            const label = document.createElement('label');
            label.setAttribute('for', key);
            label.innerText = field.label;
            this.modalContent.appendChild(label);

            if (field.type === 'text') {
                const input = document.createElement('input');
                input.id = key;
                input.type = 'text';
                this.modalContent.appendChild(input);
                return [key, input] as const;
            } else if (field.type === 'textarea') {
                const textarea = document.createElement('textarea');
                textarea.id = key;
                this.modalContent.appendChild(textarea);
                return [key, textarea] as const;
            }
            throw new Error(`Unknown field type: ${field.type}`);
        })) as {[key in keyof T]: HTMLInputElement | HTMLTextAreaElement};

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
            const values = Object.fromEntries(Object.entries(this.formFields).map(([key, field]) => {
                return [key, field.value];
            })) as T;
            this.onSave(values);
            this.hide();
        });
    }

    show(initialValues: T) {
        // Refresh the input values from the item.
        Object.entries(initialValues).forEach(([key, value]) => {
            this.formFields[key].value = value;
        });
        this.parent.show();
    }

    hide() {
        this.parent.hide();
    }
}