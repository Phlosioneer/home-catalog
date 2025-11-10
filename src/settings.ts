import { LocationList } from './location-list';
import { NavigationBar } from './navbar';
import { getLocations, removeLocation } from './database';
import { Dialog, FormDialog } from './dialog';

let removeMode: null | 'removeActive' | 'removeInProgress' = null;

document.addEventListener('DOMContentLoaded', () => {
    document.body.innerHTML += `<style>
        .remove-active .location-button {
            animation: wobble 0.5s infinite;
        }

        @keyframes wobble {
            0% { transform: translateX(4px) rotate(2deg); }
            15% { transform: translateX(-4px) rotate(-2deg); }
            30% { transform: translateX(4px) rotate(2deg); }
            45% { transform: translateX(-4px) rotate(-2deg); }
            60% { transform: translateX(2px) rotate(1deg); }
            75% { transform: translateX(-2px) rotate(-1deg); }
        }
    </style>`;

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
    const navigationBar = new NavigationBar(navigationBarElement, 'Settings');
    const messageBar = new MessageBar(messageBarElement, navigationBar);
    const editingButtons = new EditingButtons(editingButtonsElement, () => {
        if (removeMode === 'removeActive') {
            locationList.root.classList.remove('remove-active');
            removeMode = null;
        } else if (removeMode === null) {
            removeMode = 'removeActive';
            locationList.root.classList.add('remove-active');
        }
    });
    const locationList = new LocationList(locationListElement, getLocations(), async location => {
        if (removeMode === 'removeActive') {
            removeMode = 'removeInProgress';
            // Stop the remove visual effect.
            locationList.root.classList.remove('remove-active');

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
});

export class MessageBar {
    private root: HTMLElement;
    private messageElement: HTMLElement;
    private messageTimeout: number | undefined;
    constructor(root: HTMLElement, navigationBar: NavigationBar) {
        this.messageTimeout = undefined;
        this.root = root;
        root.innerHTML = `<style>
            #message-bar {
                position: fixed;
                bottom: 0;
                left: 0;
                right: 0;
                height: 50px;
                transform: translateY(-100%);
                transition: transform 0.3s ease;
                background-color: green;
                padding: 10px;
                box-sizing: border-box;
                z-index: 1;
            }
            #message-bar.visible {
                transform: translateY(0);
            }
            #message-bar .message {
                height: 100%;
                width: 100%;
                font-size: 1.2em;
                font-weight: bold;
                text-align: center;
                color: white;
            }
        </style>`;
        this.messageElement = document.createElement('div');
        this.messageElement.classList.add('message');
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
    private root: HTMLElement;
    private onRemoveButtonClick: () => void;
    private addDialog: FormDialog<{name: string, clarifier: string, iconUrl: string, diagramUrl: string}>;

    constructor(root: HTMLElement, onRemoveButtonClick: () => void) {
        this.onRemoveButtonClick = onRemoveButtonClick;
        this.root = root;
        root.innerHTML = `<style>
            #editing-buttons {
                display: flex;
                flex-direction: row;
                align-items: center;
                padding: 10px;
            }

            #editing-buttons .add-button {
                background-color: green;
                color: white;
                padding: 10px;
                border-radius: 5px;
                cursor: pointer;
            }

            #editing-buttons .add-button:hover {
                background-color: darkgreen;
            }

            #editing-buttons .remove-button {
                background-color: red;
                color: white;
                padding: 10px;
                border-radius: 5px;
                cursor: pointer;
            }
            
            #editing-buttons .remove-button:hover {
                background-color: darkred;
            }
        </style>`;

        const addButton = document.createElement('button');
        addButton.classList.add('add-button');
        addButton.innerText = 'Add';
        addButton.addEventListener('click', () => {
            console.log('add button clicked');
        });
        this.root.appendChild(addButton);
        
        const removeButton = document.createElement('button');
        removeButton.classList.add('remove-button');
        removeButton.innerText = 'Remove';
        removeButton.addEventListener('click', () => {
            this.onRemoveButtonClick();
        });
        this.root.appendChild(removeButton);
    }
}