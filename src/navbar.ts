import styles from './navbar.module.css';

export class NavigationBar {
    public readonly root: HTMLElement;

    private bar: HTMLElement;

    constructor(currentPage: string) {
        this.root = document.createElement('div');
        this.root.classList.add(styles['navigation-bar']);
        this.bar = document.createElement('div');
        this.bar.classList.add(styles['bar']);
        this.root.appendChild(this.bar);

        // All normal buttons here.
        const homeButton = document.createElement('button');
        homeButton.classList.add(styles['home-button']);
        homeButton.innerText = 'Home';
        homeButton.addEventListener('click', () => {
            window.location.href = '/index.html';
        });
        this.bar.appendChild(homeButton);
        let spacer = document.createElement('span');
        spacer.classList.add(styles['spacer']);
        this.bar.appendChild(spacer);

        const title = document.createElement('span');
        title.classList.add(styles['title']);
        title.innerText = currentPage;
        this.bar.appendChild(title);

        // Settings is always the last button, with a spacer in between.
        spacer = document.createElement('span');
        spacer.classList.add(styles['spacer']);
        this.bar.appendChild(spacer);
        const settingsButton = document.createElement('button');
        settingsButton.classList.add(styles['settings-button']);
        settingsButton.innerText = 'Settings';
        settingsButton.addEventListener('click', () => {
            window.location.href = '/settings.html';
        });
        this.bar.appendChild(settingsButton);
    }

    getBarHeight(): number {
        return this.bar.clientHeight;
    }
}