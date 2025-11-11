import { Location } from "./database";
import styles from './location-list.module.css';

export class LocationList {
    public readonly root: HTMLElement;
    
    private entries: LocationButton[];
    private readonly loadingDiv: HTMLElement;
    private readonly emptyDiv: HTMLElement;
    private readonly gridContainer: HTMLElement;
    private readonly onLocationClick: (location: Location) => void;

    constructor(locations: Promise<Location[]>, onLocationClick: (location: Location) => void) {
        this.root = document.createElement('div');
        this.root.classList.add(styles['location-list']);
        this.onLocationClick = onLocationClick;
        this.entries = [];
        locations.then(this.setLocations.bind(this));
        this.loadingDiv = document.createElement('div');
        this.loadingDiv.classList.add(styles['loading']);
        this.loadingDiv.innerHTML = 'Loading Locations...';
        this.root.appendChild(this.loadingDiv);
        this.emptyDiv = document.createElement('div');
        this.emptyDiv.classList.add(styles['empty'], styles['hidden']);
        this.emptyDiv.innerHTML = 'No locations found';
        this.root.appendChild(this.emptyDiv);
        this.gridContainer = document.createElement('div');
        this.gridContainer.classList.add(styles['grid-container'], styles['hidden']);
        this.root.appendChild(this.gridContainer);
    }

    set wobble(wobble: boolean) {
        if (wobble) {
            this.root.classList.add(styles['wobble']);
        } else {
            this.root.classList.remove(styles['wobble']);
        }
    }

    get wobble(): boolean {
        return this.root.classList.contains(styles['wobble']);
    }

    setLocations(locations: Location[]) {
        this.loadingDiv.classList.add(styles['hidden']);
        this.entries.forEach(entry => {
            entry.root.remove();
        });
        this.entries = locations.map(location => new LocationButton(location, this.onLocationClick));
        for (const entry of this.entries) {
            this.gridContainer.appendChild(entry.root);
        }
        if (this.entries.length > 0) {
            this.emptyDiv.classList.add(styles['hidden']);
            this.root.classList.add(styles['loaded']);
        } else if (this.entries.length === 0) {
            this.emptyDiv.classList.remove(styles['hidden']);
        }

        this.loadingDiv.classList.add('hidden');
        if (this.entries.length > 0) {
            this.gridContainer.classList.remove('hidden');
        } else {
            this.gridContainer.classList.add('hidden');
        }
    }
}

export class LocationButton {
    public root: HTMLElement;
    public location: Location;
    public onLocationClick: (location: Location) => void;
    public nameElement: HTMLElement;
    public clarifierElement: HTMLElement;
    public constructor(location: Location, onLocationClick: (location: Location) => void) {
        this.root = document.createElement('div');
        this.location = location;
        this.root.classList.add(styles['location-button']);
        this.onLocationClick = onLocationClick;
        this.nameElement = document.createElement('div');
        this.nameElement.classList.add(styles['location-button-name']);
        this.nameElement.innerText = location.name;
        this.root.appendChild(this.nameElement);
        this.clarifierElement = document.createElement('div');
        this.clarifierElement.classList.add(styles['location-button-clarifier']);
        this.clarifierElement.innerText = location.clarifier ?? '';
        this.root.appendChild(this.clarifierElement);
        this.root.role = 'button';
        this.root.addEventListener('click', () => {
            this.onLocationClick(location);
        });
    }
}