import { getLocation, Location, SubLocation } from "./database";
import { ItemEntry } from "./item-entry";
import { NavigationBar } from "./navbar";
import { SearchBar } from "./search-bar";

document.addEventListener('DOMContentLoaded', () => {
    const navigationBarElement = document.getElementById('navigation-bar');
    const locationDetailsElement = document.getElementById('location-details');
    const searchBarElement = document.getElementById('search-bar');
    const subLocationListElement = document.getElementById('sub-location-list');
    if (!navigationBarElement) {
        throw new Error('Navigation bar element not found');
    }
    if (!locationDetailsElement) {
        throw new Error('Location details element not found');
    }
    if (!searchBarElement) {
        throw new Error('Search bar element not found');
    }
    if (!subLocationListElement) {
        throw new Error('Sub location list element not found');
    }
    const locationUuid = new URLSearchParams(window.location.search).get('locationUuid');
    if (!locationUuid) {
        throw new Error('Location UUID not found');
    }
    const locationPromise = getLocation(locationUuid);
    new NavigationBar(navigationBarElement, 'Location View');
    new LocationDetails(locationDetailsElement, locationPromise);
    new SearchBar(searchBarElement);
    new SubLocationList(subLocationListElement, locationPromise.then(location => location.subLocations));
});

class LocationDetails {
    private root: HTMLElement;
    private locationNameElement: HTMLElement;
    private locationClarifierElement: HTMLElement;
    private iconContainerElement: HTMLElement;
    private locationIconElement: HTMLImageElement;
    private showDiagramButtonElement: HTMLButtonElement;
    private diagramElement: HTMLImageElement;

    constructor(root: HTMLElement, location: Promise<Location>) {
        this.root = root;
        root.innerHTML = `<style>
            #location-details {
                width: 100%;
                padding-bottom: 12px;
            }
            
            #location-details .location-details-container {
                display: grid;
                grid-template-columns: auto 1fr;
                grid-template-rows: auto auto auto;
                align-items: center;
                justify-content: center;
                gap: 8px;
            }
            
            #location-details .icon-container {
                grid-column: 1;
                grid-row: 1 / 4;
                margin-right: 12px;
            }
            
            #location-details .location-icon {
                width: 50px;
                height: 50px;
                border-radius: 50%;
                background-color: #f5f5f5;
                padding: 10px;
                display: flex;
                align-items: center;
                justify-content: center;
                box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
            }
            
            #location-details .location-name {
                grid-column: 2;
                grid-row: 1;
                font-size: 1.4em;
                font-weight: 600;
                text-align: left;
                color: #333;
            }
            
            #location-details .location-clarifier {
                grid-column: 2;
                grid-row: 2;
                font-size: 0.9em;
                text-align: left;
                color: #666;
            }
            
            #location-details .show-diagram-button {
                display: none;
            }
            
            #location-details.has-diagram .show-diagram-button {
                display: block;
                grid-column: 2;
                grid-row: 3;
                font-size: 0.9em;
                text-align: left;
                width: fit-content;
                padding: 6px 12px;
                background-color: #007bff;
                color: white;
                border: none;
                border-radius: 6px;
                cursor: pointer;
                transition: background-color 0.2s ease;
            }
            
            #location-details.has-diagram .show-diagram-button:hover {
                background-color: #0056b3;
            }
            
            #location-details .diagram {
                width: 100%;
                margin-top: 16px;
                border-radius: 8px;
                box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
                cursor: pointer;
                transition: transform 0.2s ease;
            }
            
            #location-details .diagram:hover {
                transform: scale(1.02);
            }
            
            #location-details .diagram.hidden {
                display: none;
            }
        </style>`;
        const container = document.createElement('div');
        this.iconContainerElement = document.createElement('div');
        this.iconContainerElement.classList.add('icon-container');
        container.appendChild(this.iconContainerElement);
        this.locationIconElement = document.createElement('img');
        this.locationIconElement.classList.add('location-icon');
        this.iconContainerElement.appendChild(this.locationIconElement);
        container.classList.add('location-details-container');
        this.locationNameElement = document.createElement('div');
        this.locationNameElement.classList.add('location-name');
        this.locationNameElement.innerText = "Loading location...";
        container.appendChild(this.locationNameElement);
        this.locationClarifierElement = document.createElement('div');
        this.locationClarifierElement.classList.add('location-clarifier');
        this.locationClarifierElement.innerText = "Loading location...";
        container.appendChild(this.locationClarifierElement);
        this.showDiagramButtonElement = document.createElement('button');
        this.showDiagramButtonElement.classList.add('show-diagram-button');
        this.showDiagramButtonElement.innerText = 'Show Diagram';
        this.showDiagramButtonElement.addEventListener('click', this.onToggleDiagram.bind(this));
        container.appendChild(this.showDiagramButtonElement);
        root.appendChild(container);
        this.diagramElement = document.createElement('img');
        this.diagramElement.classList.add('diagram', 'hidden');
        this.diagramElement.addEventListener('click', () => window.location.href = this.diagramElement.src);
        root.appendChild(this.diagramElement);

        location.then(this.setLocation.bind(this));
    }

    setLocation(location: Location) {
        this.locationNameElement.innerText = location.name;
        this.locationClarifierElement.innerText = location.clarifier ?? '';
        if (location.icon) {
            this.locationIconElement.src = location.icon;
        } else {
            this.locationIconElement.src = '';
        }
        
        // Hide the diagram by default.
        this.diagramElement.classList.add('hidden');
        this.showDiagramButtonElement.innerText = 'Show Diagram';
        if (location.diagramUrl) {
            this.root.classList.add('has-diagram');
            this.diagramElement.src = location.diagramUrl;
        } else {
            this.root.classList.remove('has-diagram');
        }
    }

    onToggleDiagram() {
        if (this.diagramElement.classList.contains('hidden')) {
            this.showDiagramButtonElement.innerText = 'Hide Diagram';
            this.diagramElement.classList.remove('hidden');
        } else {
            this.diagramElement.classList.add('hidden');
            this.showDiagramButtonElement.innerText = 'Show Diagram';
        }
    }
}

class SubLocationList {
    private root: HTMLElement;
    private entries: SubLocationEntry[];
    private loadingDiv: HTMLElement;
    private emptyDiv: HTMLElement;

    constructor(root: HTMLElement, subLocations: Promise<SubLocation[]>) {
        this.root = root;
        root.innerHTML = `<style>
            #sub-location-list {
                width: 100%;
                display: flex;
                flex-direction: column;
                gap: 16px;
                margin-top: 24px;
            }
            
            #sub-location-list .loading,
            #sub-location-list .empty {
                font-size: 1.2em;
                text-align: center;
                color: #666;
                padding: 32px;
            }
            
            #sub-location-list .hidden {
                display: none;
            }
        </style>`;

        this.entries = [];
        this.loadingDiv = document.createElement('div');
        this.loadingDiv.classList.add('loading');
        this.loadingDiv.innerHTML = 'Loading Sub Locations...';
        root.appendChild(this.loadingDiv);
        this.emptyDiv = document.createElement('div');
        this.emptyDiv.classList.add('empty', 'hidden');
        this.emptyDiv.innerHTML = 'No sub locations found';
        root.appendChild(this.emptyDiv);
        subLocations.then(this.setSubLocations.bind(this));
    }

    setSubLocations(subLocations: SubLocation[]) {
        this.loadingDiv.classList.add('hidden');
        if (subLocations.length > 0) {
            this.emptyDiv.classList.add('hidden');
        } else {
            this.emptyDiv.classList.remove('hidden');
        }
        this.entries.forEach(entry => {
            entry.root.remove();
        });
        this.entries = subLocations.map(subLocation => {
            const element = document.createElement('div');
            this.root.appendChild(element);
            return new SubLocationEntry(subLocation, element)
        });
    }
}

class SubLocationEntry {
    public root: HTMLElement;
    public subLocation: SubLocation;
    private entries: ItemEntry[];
    private emptyDiv: HTMLElement;
    private nameElement: HTMLElement;
    private countElement: HTMLElement;
    private toggleIndicatorElement: HTMLElement;
    private addButtonElement: HTMLButtonElement;
    private itemListElement: HTMLElement;

    constructor(subLocation: SubLocation, root: HTMLElement) {
        this.root = root;
        this.subLocation = subLocation;
        root.innerHTML = `<style>
            .sub-location-entry {
                background-color: #fff;
                border-radius: 12px;
                box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
                padding: 16px;
                transition: box-shadow 0.2s ease;
            }
            
            .sub-location-entry:hover {
                box-shadow: 0 4px 12px rgba(0, 0, 0, 0.12);
            }
            
            .sub-location-entry .header {
                display: grid;
                grid-template-columns: 1fr auto auto;
                gap: 12px;
                cursor: pointer;
                user-select: none;
            }
            
            .sub-location-entry .header .name {
                grid-column: 1;
                grid-row: 1;
                text-align: left;
                font-weight: 600;
                font-size: 1.3em;
                color: #333;
            }
            
            .sub-location-entry .header .count {
                grid-column: 1;
                grid-row: 2;
                text-align: left;
                font-size: 0.95em;
                color: #666;
            }
            
            .sub-location-entry .header .add-button {
                grid-column: 3;
                grid-row: 1 / 3;
                width: 50px;
                height: 50px;
                display: flex;
                align-items: center;
                justify-content: center;
                font-size: 1.6em;
                font-weight: 600;
                color: #007bff;
                cursor: pointer;
                transition: all 0.2s ease;
                user-select: none;
                background: none;
                border: 2px solid #007bff;
                border-radius: 12px;
                background-color: #f8f9fa;
            }
            
            .sub-location-entry .header .add-button:hover {
                background-color: #007bff;
                color: white;
                transform: scale(1.05);
            }
            
            .sub-location-entry .header .add-button:active {
                transform: scale(0.95);
            }
            
            .sub-location-entry .header .toggle-indicator {
                width: 50px;
                height: 50px;
                grid-column: 2;
                grid-row: 1 / 3;
                display: flex;
                align-items: center;
                justify-content: center;
            }
            
            .sub-location-entry .header .down-arrow {
                font-size: 1.4em;
                font-weight: bold;
                font-family: sans-serif;
                color: #666;
                transform: rotate(-90deg);
                transition: transform 0.3s ease, color 0.2s ease;
            }
            
            .sub-location-entry.expanded .header .down-arrow {
                transform: rotate(0deg);
                color: #007bff;
            }
            
            .sub-location-entry .empty {
                font-size: 1.1em;
                text-align: center;
                color: #999;
                padding: 24px;
                font-style: italic;
            }
            
            .sub-location-entry .empty.hidden {
                display: none;
            }
            
            .sub-location-entry .item-list {
                display: none;
                margin-top: 16px;
                padding-top: 16px;
                border-top: 1px solid #e0e0e0;
            }
            
            .sub-location-entry.expanded .item-list {
                display: block;
            }
        </style>`;
        root.classList.add('sub-location-entry');
        const header = document.createElement('div');
        header.classList.add('header');
        this.nameElement = document.createElement('div');
        this.nameElement.classList.add('name');
        this.nameElement.innerText = subLocation.name;
        header.appendChild(this.nameElement);
        this.countElement = document.createElement('div');
        this.countElement.classList.add('count');
        this.countElement.innerText = 'Entries: 0';
        header.appendChild(this.countElement);
        this.toggleIndicatorElement = document.createElement('div');
        this.toggleIndicatorElement.classList.add('toggle-indicator');
        const downArrow = document.createElement('div');
        downArrow.innerText = '▼';
        downArrow.classList.add('down-arrow');
        this.toggleIndicatorElement.appendChild(downArrow);
        header.appendChild(this.toggleIndicatorElement);
        this.addButtonElement = document.createElement('button');
        this.addButtonElement.classList.add('add-button');
        this.addButtonElement.innerText = '+';
        this.addButtonElement.addEventListener('click', this.onAddButtonClick.bind(this));
        header.appendChild(this.addButtonElement);
        root.appendChild(header);
        this.itemListElement = document.createElement('div');
        this.itemListElement.classList.add('item-list');
        this.emptyDiv = document.createElement('div');
        this.emptyDiv.classList.add('empty', 'hidden');
        this.emptyDiv.innerHTML = 'No items found';
        this.itemListElement.appendChild(this.emptyDiv);
        root.appendChild(this.itemListElement);
        header.addEventListener('click', this.onToggleItemList.bind(this));

        this.entries = Object.values(subLocation.items).map(item => {
            const element = document.createElement('div');
            this.itemListElement.appendChild(element);
            return new ItemEntry(item, element);
        });
        this.entries.sort((a, b) => a.item.name.localeCompare(b.item.name));

        if (this.entries.length > 0) {
            this.emptyDiv.classList.add('hidden');
        } else {
            this.emptyDiv.classList.remove('hidden');
        }
    }

    onAddButtonClick(event: Event) {
        event.stopPropagation();
        this.root.classList.add('expanded');
    }

    onToggleItemList(event: Event) {
        event.stopPropagation();
        this.root.classList.toggle('expanded');
    }
}

