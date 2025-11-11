import { getLocation, Location, SubLocation } from "./database";
import { ItemEntry } from "./item-entry";
import { NavigationBar } from "./navbar";
import { SearchBar } from "./search-bar";
import styles from './location-view.module.css';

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
    const navigationBar = new NavigationBar('Location View');
    navigationBarElement.appendChild(navigationBar.root);
    const locationDetails = new LocationDetails(locationPromise);
    locationDetailsElement.appendChild(locationDetails.root);
    const searchBar = new SearchBar();
    searchBarElement.appendChild(searchBar.root);
    const subLocationList = new SubLocationList(locationPromise.then(location => location.subLocations));
    subLocationListElement.appendChild(subLocationList.root);
});

class LocationDetails {
    public readonly root: HTMLElement;
    private locationNameElement: HTMLElement;
    private locationClarifierElement: HTMLElement;
    private iconContainerElement: HTMLElement;
    private locationIconElement: HTMLImageElement;
    private showDiagramButtonElement: HTMLButtonElement;
    private diagramElement: HTMLImageElement;

    constructor(location: Promise<Location>) {
        this.root = document.createElement('div');
        this.root.classList.add(styles['location-details']);
        const container = document.createElement('div');
        this.iconContainerElement = document.createElement('div');
        this.iconContainerElement.classList.add(styles['icon-container']);
        container.appendChild(this.iconContainerElement);
        this.locationIconElement = document.createElement('img');
        this.locationIconElement.classList.add(styles['location-icon']);
        this.iconContainerElement.appendChild(this.locationIconElement);
        container.classList.add(styles['location-details-container']);
        this.locationNameElement = document.createElement('div');
        this.locationNameElement.classList.add(styles['location-name']);
        this.locationNameElement.innerText = "Loading location...";
        container.appendChild(this.locationNameElement);
        this.locationClarifierElement = document.createElement('div');
        this.locationClarifierElement.classList.add(styles['location-clarifier']);
        this.locationClarifierElement.innerText = "Loading location...";
        container.appendChild(this.locationClarifierElement);
        this.showDiagramButtonElement = document.createElement('button');
        this.showDiagramButtonElement.classList.add(styles['show-diagram-button']);
        this.showDiagramButtonElement.innerText = 'Show Diagram';
        this.showDiagramButtonElement.addEventListener('click', this.onToggleDiagram.bind(this));
        container.appendChild(this.showDiagramButtonElement);
        this.root.appendChild(container);
        this.diagramElement = document.createElement('img');
        this.diagramElement.classList.add(styles['diagram'], styles['hidden']);
        this.diagramElement.addEventListener('click', () => window.location.href = this.diagramElement.src);
        this.root.appendChild(this.diagramElement);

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
        this.diagramElement.classList.add(styles['hidden']);
        this.showDiagramButtonElement.innerText = 'Show Diagram';
        if (location.diagramUrl) {
            this.root.classList.add('has-diagram');
            this.diagramElement.src = location.diagramUrl;
        } else {
            this.root.classList.remove('has-diagram');
        }
    }

    onToggleDiagram() {
        if (this.diagramElement.classList.contains(styles['hidden'])) {
            this.showDiagramButtonElement.innerText = 'Hide Diagram';
            this.diagramElement.classList.remove(styles['hidden']);
        } else {
            this.diagramElement.classList.add(styles['hidden']);
            this.showDiagramButtonElement.innerText = 'Show Diagram';
        }
    }
}

class SubLocationList {
    public readonly root: HTMLElement;
    private entries: SubLocationEntry[];
    private loadingDiv: HTMLElement;
    private emptyDiv: HTMLElement;

    constructor(subLocations: Promise<SubLocation[]>) {
        this.root = document.createElement('div');
        this.entries = [];
        this.loadingDiv = document.createElement('div');
        this.loadingDiv.classList.add(styles['loading']);
        this.loadingDiv.innerHTML = 'Loading Sub Locations...';
        this.root.appendChild(this.loadingDiv);
        this.emptyDiv = document.createElement('div');
        this.emptyDiv.classList.add(styles['empty'], styles['hidden']);
        this.emptyDiv.innerHTML = 'No sub locations found';
        this.root.appendChild(this.emptyDiv);
        subLocations.then(this.setSubLocations.bind(this));
    }

    setSubLocations(subLocations: SubLocation[]) {
        this.loadingDiv.classList.add(styles['hidden']);
        if (subLocations.length > 0) {
            this.emptyDiv.classList.add(styles['hidden']);
        } else {
            this.emptyDiv.classList.remove(styles['hidden']);
        }
        this.entries.forEach(entry => {
            entry.root.remove();
        });
        this.entries = subLocations.map(subLocation => new SubLocationEntry(subLocation));
        for (const entry of this.entries) {
            this.root.appendChild(entry.root);
        }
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

    constructor(subLocation: SubLocation) {
        this.root = document.createElement('div');
        this.root.classList.add(styles['sub-location-entry']);
        this.subLocation = subLocation;
        const header = document.createElement('div');
        header.classList.add(styles['header']);
        this.nameElement = document.createElement('div');
        this.nameElement.classList.add(styles['name']);
        this.nameElement.innerText = subLocation.name;
        header.appendChild(this.nameElement);
        this.countElement = document.createElement('div');
        this.countElement.classList.add(styles['count']);
        this.countElement.innerText = 'Entries: 0';
        header.appendChild(this.countElement);
        this.toggleIndicatorElement = document.createElement('div');
        this.toggleIndicatorElement.classList.add(styles['toggle-indicator']);
        const downArrow = document.createElement('div');
        downArrow.innerText = '▼';
        downArrow.classList.add(styles['down-arrow']);
        this.toggleIndicatorElement.appendChild(downArrow);
        header.appendChild(this.toggleIndicatorElement);
        this.addButtonElement = document.createElement('button');
        this.addButtonElement.classList.add(styles['add-button']);
        this.addButtonElement.innerText = '+';
        this.addButtonElement.addEventListener('click', this.onAddButtonClick.bind(this));
        header.appendChild(this.addButtonElement);
        this.root.appendChild(header);
        this.itemListElement = document.createElement('div');
        this.itemListElement.classList.add(styles['item-list']);
        this.emptyDiv = document.createElement('div');
        this.emptyDiv.classList.add(styles['empty'], styles['hidden']);
        this.emptyDiv.innerHTML = 'No items found';
        this.itemListElement.appendChild(this.emptyDiv);
        this.root.appendChild(this.itemListElement);
        header.addEventListener('click', this.onToggleItemList.bind(this));

        this.entries = Object.values(subLocation.items).map(item => new ItemEntry(item));
        this.entries.sort((a, b) => a.item.name.localeCompare(b.item.name));
        for (const entry of this.entries) {
            this.itemListElement.appendChild(entry.root);
        }

        if (this.entries.length > 0) {
            this.emptyDiv.classList.add(styles['hidden']);
        } else {
            this.emptyDiv.classList.remove(styles['hidden']);
        }
    }

    onAddButtonClick(event: Event) {
        event.stopPropagation();
        this.root.classList.add(styles['expanded']);
    }

    onToggleItemList(event: Event) {
        event.stopPropagation();
        this.root.classList.toggle(styles['expanded']);
    }
}

