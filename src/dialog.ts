import styles from './dialog.module.css';

export class Dialog {
    public readonly root: HTMLElement;
    public readonly contentElement: HTMLDivElement;
    private onDismissed: (() => void) | null;

    constructor(onDismissed: (() => void) | null = null) {
        this.onDismissed = onDismissed;
        this.root = document.createElement('div');
        this.root.classList.add(styles['dialog'], styles['hidden']);
        this.contentElement = document.createElement('div');
        this.contentElement.classList.add(styles['modal-content']);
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
        this.root.classList.remove(styles['hidden']);
    }

    hide() {
        this.root.classList.add(styles['hidden']);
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
    
    constructor(formFields: {[key in keyof T]: {type: "text" | "textarea", label: string}}, onSave: (values: T) => void) {
        this.onSave = onSave;
        
        this.parent = new Dialog(() => {});
        this.root = this.parent.root;
        this.modalContent = this.parent.contentElement;
        this.modalContent.classList.add(styles['form-dialog']);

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
        buttonBar.classList.add(styles['button-bar']);
        this.saveButton = document.createElement('button');
        this.saveButton.type = 'button';
        this.saveButton.innerText = 'Save';

        this.cancelButton = document.createElement('button');
        this.cancelButton.type = 'button';
        this.cancelButton.innerText = 'Cancel';
        this.cancelButton.classList.add(styles['cancel']);

        buttonBar.appendChild(this.cancelButton);
        buttonBar.appendChild(this.saveButton);
        this.modalContent.appendChild(buttonBar);

        // TODO: This should be handled by the Dialog class.
        // Hide dialog when clicking outside modal content
        this.root.addEventListener('click', (event) => {
            // Prevent event propagation to the parent unconditionally..
            event.stopPropagation();

            // Hide the dialog if the user clicks outside the modal content.
            if (event.target === this.root) {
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