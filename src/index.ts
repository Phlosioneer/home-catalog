import { getLocations } from './database';
import { NavigationBar } from './navbar';
import { SearchBar } from './search-bar';
import { LocationList } from './location-list';

let locationList: LocationList | null = null;

document.addEventListener('DOMContentLoaded', () => {
    const navigationBarElement = document.getElementById('navigation-bar');
    const searchBarElement = document.getElementById('search-bar');
    const locationListElement = document.getElementById('location-list');
    if (!locationListElement) {
        throw new Error('Location list element not found');
    }
    if (!searchBarElement) {
        throw new Error('Search bar element not found');
    }
    if (!navigationBarElement) {
        throw new Error('Navigation bar element not found');
    }
    const navigationBar = new NavigationBar('Home');
    navigationBarElement.appendChild(navigationBar.root);
    const searchBar = new SearchBar();
    searchBarElement.appendChild(searchBar.root);
    locationList = new LocationList(getLocations(), location => {
        window.location.href = `/location-view.html?locationUuid=${location.locationUuid}`;
    });
    locationListElement.appendChild(locationList.root);
});


