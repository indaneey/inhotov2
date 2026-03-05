class Dropdown {
    constructor(selector) {
        this.selector = selector;
        this.init();
    }

    init() {
        const containers = typeof this.selector === 'string' ? document.querySelectorAll(this.selector) : this.selector;
        if (!containers.length) {
            console.error(`Elements with selector "${this.selector}" not found.`);
            return;
        }

        containers.forEach(container => {
            const button = container.querySelector('.dropdown_button');
            const content = container.querySelector('.dropdown_content');

            if (!button || !content) {
                console.error('Dropdown button or content not found.');
                return;
            }

            // Add chevron icon if it doesn't exist
            let chevronIcon = button.querySelector('.chevron-icon');
            if (!chevronIcon) {
                chevronIcon = document.createElement('i');
                chevronIcon.classList.add('fas', 'fa-chevron-down', 'chevron-icon'); // Font Awesome
                // chevronIcon.classList.add('mdi', 'mdi-chevron-down', 'chevron-icon'); // MDI
                button.appendChild(chevronIcon);
            }

            button.addEventListener('click', () => {
                container.classList.toggle('dropdown_active');
                content.style.display = content.style.display === 'block' ? 'none' : 'block';
            });

            document.addEventListener('click', (event) => {
                if (!container.contains(event.target)) {
                    container.classList.remove('dropdown_active');
                    content.style.display = 'none';
                }
            });

            // Close the dropdown when an item is clicked
            const items = content.querySelectorAll('a');
            items.forEach(item => {
                item.addEventListener('click', () => {
                    container.classList.remove('dropdown_active');
                    content.style.display = 'none';
                });
            });
        });
    }
}

export { Dropdown };

// Usage example:
// new Dropdown('.dropdown');