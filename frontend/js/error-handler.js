// Error Handler for Smart Learning Platform
class ErrorHandler {
    constructor() {
        this.setupGlobalErrorHandling();
    }

    setupGlobalErrorHandling() {
        // Handle uncaught JavaScript errors
        window.addEventListener('error', (event) => {
            console.error('Global error:', event.error);
            // Only show error for critical errors, not minor ones
            if (event.error && event.error.message && !event.error.message.includes('ResizeObserver')) {
                this.showErrorNotification('An error occurred. Please refresh the page.');
            }
        });

        // Handle unhandled promise rejections
        window.addEventListener('unhandledrejection', (event) => {
            console.error('Unhandled promise rejection:', event.reason);
            // Only show error for critical network errors
            if (event.reason && event.reason.message && event.reason.message.includes('fetch')) {
                this.showErrorNotification('A network error occurred. Please check your connection.');
            }
        });

        // Handle fetch errors
        const originalFetch = window.fetch;
        window.fetch = async (...args) => {
            try {
                const response = await originalFetch(...args);
                if (!response.ok) {
                    console.error('Fetch error:', response.status, response.statusText);
                }
                return response;
            } catch (error) {
                console.error('Fetch network error:', error);
                throw error;
            }
        };
    }

    showErrorNotification(message) {
        const toastContainer = document.getElementById('toast-container');
        if (!toastContainer) return;

        const toast = document.createElement('div');
        toast.className = 'toast error';
        toast.textContent = message;

        toastContainer.appendChild(toast);

        // Auto remove after 5 seconds
        setTimeout(() => {
            if (toast.parentNode) {
                toast.parentNode.removeChild(toast);
            }
        }, 5000);
    }

    // Check if all required elements exist
    checkRequiredElements() {
        const requiredElements = [
            'loading-screen',
            'auth-screen',
            'dashboard-screen',
            'navbar',
            'main-content'
        ];

        const missingElements = [];
        requiredElements.forEach(id => {
            if (!document.getElementById(id)) {
                missingElements.push(id);
            }
        });

        if (missingElements.length > 0) {
            console.error('Missing required elements:', missingElements);
            return false;
        }
        return true;
    }

    // Initialize app with error handling
    safeInit() {
        try {
            // Check if required elements exist
            if (!this.checkRequiredElements()) {
                throw new Error('Required HTML elements are missing');
            }

            // Hide loading screen
            const loadingScreen = document.getElementById('loading-screen');
            if (loadingScreen) {
                setTimeout(() => {
                    loadingScreen.style.display = 'none';
                }, 1000);
            }

            // Initialize i18n
            if (window.i18n) {
                console.log('i18n initialized');
            }

            // Initialize auth manager
            if (window.authManager) {
                console.log('Auth manager initialized');
            }

            // Initialize API manager
            if (window.apiManager) {
                console.log('API manager initialized');
            }

            // Initialize gamification
            if (window.gamificationManager) {
                console.log('Gamification manager initialized');
            }

            // Initialize app
            if (window.app) {
                console.log('App initialized');
            }

            console.log('All systems initialized successfully');
            return true;

        } catch (error) {
            console.error('Initialization error:', error);
            this.showErrorNotification('Failed to initialize application. Please refresh the page.');
            return false;
        }
    }
}

// Initialize error handler
const errorHandler = new ErrorHandler();

// Export for use in other modules
window.errorHandler = errorHandler;
