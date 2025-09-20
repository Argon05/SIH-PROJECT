// API Manager for handling all backend communications
class APIManager {
    constructor() {
        this.baseURL = '/api';
        this.token = null;
    }

    setToken(token) {
        this.token = token;
    }

    getHeaders() {
        const headers = {
            'Content-Type': 'application/json',
        };

        if (this.token) {
            headers['Authorization'] = `Bearer ${this.token}`;
        }

        return headers;
    }

    async request(endpoint, options = {}) {
        const url = `${this.baseURL}${endpoint}`;
        const config = {
            headers: this.getHeaders(),
            ...options,
        };

        try {
            const response = await fetch(url, config);
            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || `HTTP error! status: ${response.status}`);
            }

            return data;
        } catch (error) {
            console.error(`API request failed for ${endpoint}:`, error);
            throw error;
        }
    }

    // Subjects API
    async getSubjects() {
        return this.request('/subjects');
    }

    // Lessons API
    async getLessons(subjectId) {
        return this.request(`/lessons/${subjectId}`);
    }

    // Questions API
    async getQuestions(lessonId) {
        return this.request(`/questions/${lessonId}`);
    }

    // Progress API
    async saveProgress(lessonId, score, timeSpent) {
        return this.request('/progress', {
            method: 'POST',
            body: JSON.stringify({
                lesson_id: lessonId,
                score: score,
                time_spent: timeSpent,
            }),
        });
    }

    async getProgress(userId) {
        return this.request(`/progress/${userId}`);
    }

    // Analytics API (Teacher only)
    async getStudentAnalytics() {
        return this.request('/analytics/students');
    }

    // Authentication API
    async login(username, password) {
        return this.request('/auth/login', {
            method: 'POST',
            body: JSON.stringify({ username, password }),
        });
    }

    async register(userData) {
        return this.request('/auth/register', {
            method: 'POST',
            body: JSON.stringify(userData),
        });
    }
}

// Initialize API manager
const apiManager = new APIManager();

// Update token when authentication changes
document.addEventListener('DOMContentLoaded', () => {
    const token = localStorage.getItem('token');
    if (token) {
        apiManager.setToken(token);
    }
});

// Export for use in other modules
window.apiManager = apiManager;
