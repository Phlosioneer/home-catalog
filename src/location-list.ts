import { Location } from "./database";

export class LocationList {
    public root: HTMLElement;
    
    private entries: { location: Location, element: HTMLElement }[];
    private loadingDiv: HTMLElement;
    private emptyDiv: HTMLElement;
    private gridContainer: HTMLElement;
    private onLocationClick: (location: Location) => void;

    constructor(root: HTMLElement, locations: Promise<Location[]>, onLocationClick: (location: Location) => void) {
        this.root = root;
        this.entries = [];
        locations.then(this.setLocations.bind(this));
        this.onLocationClick = onLocationClick;

        root.innerHTML = `<style>
            #location-list .grid-container {
                display: grid;
                grid-template-columns: 1fr 1fr;
                width: 100%;
            }
            #location-list .hidden { display: none; }
            #location-list .location-button {
                margin: 5% 10%;
                padding: 10%;
                font-size: 1.4em;
                text-align: center;
                border: 1px solid #ccc;
                border-radius: 5px;
                background-color: #f0f0f0;
                color: #333;
                cursor: pointer;
                transition: background-color 0.3s ease;
                display: flex;
                flex-direction: column;
                align-items: center;
                justify-content: center;
                transition: background-color 0.3s ease;
                user-select: none;
            }
            #location-list .location-button-name {
                font-size: 1.4em;
                text-align: center;
            }
            #location-list .location-button-clarifier {
                font-size: 0.8em;
                text-align: center;
            }
            #location-list .location-button-no-clarifier .location-button-clarifier {
                display: none;
            }
            #location-list .location-button:hover {
                background-color: #e0e0e0;
            }
            #location-list .location-button:active {
                background-color: #d0d0d0;
            }

            #location-list.wobble .location-button {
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
        </style>`
        this.loadingDiv = document.createElement('div');
        this.loadingDiv.classList.add('loading');
        this.loadingDiv.innerHTML = 'Loading Locations...';
        this.root.appendChild(this.loadingDiv);
        this.emptyDiv = document.createElement('div');
        this.emptyDiv.classList.add('empty', 'hidden');
        this.emptyDiv.innerHTML = 'No locations found';
        this.root.appendChild(this.emptyDiv);
        this.gridContainer = document.createElement('div');
        this.gridContainer.classList.add('grid-container', 'hidden');
        this.root.appendChild(this.gridContainer);
    }

    set wobble(wobble: boolean) {
        if (wobble) {
            this.root.classList.add('wobble');
        } else {
            this.root.classList.remove('wobble');
        }
    }

    get wobble(): boolean {
        return this.root.classList.contains('wobble');
    }

    setLocations(locations: Location[]) {
        this.entries.forEach(entry => {
            entry.element.remove();
        });
        this.entries = locations.map(location => {
            const element = document.createElement('div');
            element.classList.add('location-button');
            element.innerHTML = `<div class="location-button-name">${location.name}</div><div class="location-button-clarifier">${location.clarifier}</div>`;
            if (!location.clarifier) {
                element.classList.add('location-button-no-clarifier');
            }
            element.role = 'button';
            element.addEventListener('click', () => {
                this.onLocationClick(location);
            });
            this.gridContainer.appendChild(element);
            return { location, element };
        });
        if (this.entries.length > 0) {
            this.root.classList.add('loaded');
        } else if (this.entries.length === 0) {
            this.root.innerHTML = '<div class="empty">No locations found</div>';
        }

        this.loadingDiv.classList.add('hidden');
        if (this.entries.length > 0) {
            this.gridContainer.classList.remove('hidden');
        } else {
            this.gridContainer.classList.add('hidden');
        }
    }
}