import { LocationList } from './location-list';
import { NavigationBar } from './navbar';
import { getLocations, removeLocation } from './database';
import { FormDialog } from './dialog';
import styles from './settings.module.css';

let removeMode: null | 'removeActive' | 'removeInProgress' = null;

document.addEventListener('DOMContentLoaded', () => {
    const navigationBarElement = document.getElementById('navigation-bar');
    const messageBarElement = document.getElementById('message-bar');
    const editingButtonsElement = document.getElementById('editing-buttons');
    const locationListElement = document.getElementById('location-list');
    if (!navigationBarElement) {
        throw new Error('Navigation bar element not found');
    }
    if (!messageBarElement) {
        throw new Error('Message bar element not found');
    }
    if (!editingButtonsElement) {
        throw new Error('Editing buttons element not found');
    }
    if (!locationListElement) {
        throw new Error('Location list element not found');
    }
    const navigationBar = new NavigationBar('Settings');
    navigationBarElement.appendChild(navigationBar.root);
    const messageBar = new MessageBar(navigationBar);
    messageBarElement.appendChild(messageBar.root);
    const editingButtons = new EditingButtons(() => {
        if (removeMode === 'removeActive') {
            locationList.wobble = false;
            removeMode = null;
        } else if (removeMode === null) {
            removeMode = 'removeActive';
            locationList.wobble = true;
        }
    });
    editingButtonsElement.appendChild(editingButtons.root);
    const locationList = new LocationList(getLocations(), async location => {
        if (removeMode === 'removeActive') {
            removeMode = 'removeInProgress';
            // Stop the remove visual effect.
            locationList.wobble = false;

            // Start removing the location from the database.
            messageBar.show('Removing location...');
            await removeLocation(location);
            messageBar.show('Location removed successfully. Reloading locations...');
            locationList.setLocations(await getLocations());
            messageBar.show('Locations reloaded!', 2000)
            removeMode = null;
        } else {
            window.location.href = `/location-editor.html?locationUuid=${location.locationUuid}`;
        }
        removeMode = null;
    });
    locationListElement.appendChild(locationList.root);
});

export class MessageBar {
    public readonly root: HTMLElement;
    private messageElement: HTMLElement;
    private messageTimeout: number | undefined;
    constructor(navigationBar: NavigationBar) {
        this.root = document.createElement('div');
        this.root.classList.add(styles['message-bar']);
        this.messageTimeout = undefined;
        this.messageElement = document.createElement('div');
        this.messageElement.classList.add(styles.message);
        this.root.appendChild(this.messageElement);
        setTimeout(() => this.root.style.top = `${navigationBar.getBarHeight()}px`);
    }

    show(message: string, timeout: number | null = null) {
        clearTimeout(this.messageTimeout);
        this.messageTimeout = undefined;
        if (timeout !== null) {
            this.messageTimeout = setTimeout(() => {
                this.root.classList.remove('visible');
            }, timeout);
        }
        this.root.classList.add('visible');
        this.messageElement.innerText = message;
    }

    hide() {
        clearTimeout(this.messageTimeout);
        this.messageTimeout = undefined;
        this.root.classList.remove('visible');
    }
}

class EditingButtons {
    public readonly root: HTMLElement;
    private onRemoveButtonClick: () => void;
    //TODO: private addDialog: FormDialog<{name: string, clarifier: string, iconUrl: string, diagramUrl: string}>;

    constructor(onRemoveButtonClick: () => void) {
        this.root = document.createElement('div');
        this.root.classList.add(styles['editing-buttons']);
        this.onRemoveButtonClick = onRemoveButtonClick;
        const addButton = document.createElement('button');
        addButton.classList.add(styles['add-button']);
        addButton.innerText = 'Add';
        addButton.addEventListener('click', () => {
            console.log('add button clicked');
        });
        this.root.appendChild(addButton);
        
        const removeButton = document.createElement('button');
        removeButton.classList.add(styles['remove-button']);
        removeButton.innerText = 'Remove';
        removeButton.addEventListener('click', () => {
            this.onRemoveButtonClick();
        });
        this.root.appendChild(removeButton);
    }
}