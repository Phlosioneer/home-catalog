

export class NavigationBar {
    public root: HTMLElement;

    private bar: HTMLElement;

    constructor(root: HTMLElement, currentPage: string) {
        this.root = root;
        root.innerHTML = `<style>
            #navigation-bar {
                height: 50px;
                width: 100%;
            }
            #navigation-bar .bar {
                position: fixed;
                top: 0;
                left: 0;
                right: 0;
                display: flex;
                flex-direction: row;
                justify-content: space-between;
                align-items: center;
                background-color: #f0f0f0;
                z-index: 1000;
            }
            
            #navigation-bar button {
                margin: 0;
                padding: 10px 20px;
                border: 1px solid black;
                border-top: none;
                border-radius: 0;
                background-color: #f0f0f0;
                color: #333;
                cursor: pointer;
                font-size: 1.2em;
            }
            #navigation-bar button:hover {
                background-color: #e0e0e0;
            }
            #navigation-bar button:active {
                background-color: #d0d0d0;
            }
            #navigation-bar spacer {
                flex: 1;
            }
            #navigation-bar button:first-child {
                border-left: none;
            }
            #navigation-bar button:last-child {
                border-right: none;
            }
            #navigation-bar .title {
                font-size: 1.2em;
                font-weight: bold;
                text-align: center;
            }
        </style>`;
        this.bar = document.createElement('div');
        this.bar.classList.add('bar');
        this.root.appendChild(this.bar);

        // All normal buttons here.
        const homeButton = document.createElement('button');
        homeButton.classList.add('home-button');
        homeButton.innerText = 'Home';
        homeButton.addEventListener('click', () => {
            window.location.href = '/index.html';
        });
        this.bar.appendChild(homeButton);
        let spacer = document.createElement('span');
        spacer.classList.add('spacer');
        this.bar.appendChild(spacer);

        const title = document.createElement('span');
        title.classList.add('title');
        title.innerText = currentPage;
        this.bar.appendChild(title);

        // Settings is always the last button, with a spacer in between.
        spacer = document.createElement('span');
        spacer.classList.add('spacer');
        this.bar.appendChild(spacer);
        const settingsButton = document.createElement('button');
        settingsButton.classList.add('settings-button');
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