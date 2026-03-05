// Add network status management
const networkStatus = {
    statusBar: null,
    
    init() {
        // Create status bar element
        this.statusBar = document.createElement('div');
        this.statusBar.className = 'network-status-bar';
        this.statusBar.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            right: 0;
            padding: 10px;
            background: #f44336;
            color: white;
            text-align: center;
            z-index: 9999;
            display: none;
        `;
        document.body.appendChild(this.statusBar);

        // Add event listeners
        window.addEventListener('offline', () => this.handleOffline());
        window.addEventListener('online', () => this.handleOnline());
        
        // Initial check
        if (!navigator.onLine) this.handleOffline();
    },
    refreshItems: [],
    addRefreshItem(item) {
        this.refreshItems.push(item)
    },

    handleOffline() {
        this.statusBar.textContent = 'You are currently offline. Some features may not work properly.';
        this.statusBar.style.display = 'block';
    },

    async handleOnline() {
        this.statusBar.textContent = 'Connection restored. Updating content...';
        this.statusBar.style.backgroundColor = '#4caf50';
        
        try {

            this.refreshItems.forEach(async item => await item());
            // Hide the status bar after successful update
            setTimeout(() => {
                this.statusBar.style.display = 'none';
            }, 2000);
        } catch (error) {
            console.error('Error refreshing content:', error);
            this.statusBar.textContent = 'Error updating content. Please refresh the page.';
            this.statusBar.style.backgroundColor = '#f44336';
        }
    },


};

// Initialize network status monitoring
networkStatus.init();

window.networkStatus = networkStatus
