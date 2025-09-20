// Authentication System
class AuthManager {
    constructor() {
        this.currentUser = null;
        this.token = localStorage.getItem('token');
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.checkAuthStatus();
    }

    setupEventListeners() {
        // Tab switching
        const loginTab = document.getElementById('login-tab');
        const signupTab = document.getElementById('signup-tab');
        const loginForm = document.getElementById('login-form');
        const signupForm = document.getElementById('signup-form');

        if (loginTab && signupTab) {
            loginTab.addEventListener('click', () => this.switchTab('login'));
            signupTab.addEventListener('click', () => this.switchTab('signup'));
        }

        // Role selection handler
        const roleSelect = document.getElementById('signup-role');
        const gradeGroup = document.getElementById('grade-group');
        
        if (roleSelect && gradeGroup) {
            roleSelect.addEventListener('change', (e) => {
                if (e.target.value === 'student') {
                    gradeGroup.style.display = 'block';
                } else {
                    gradeGroup.style.display = 'none';
                }
            });
        }

        // Form submissions
        if (loginForm) {
            loginForm.addEventListener('submit', (e) => this.handleLogin(e));
        }

        if (signupForm) {
            signupForm.addEventListener('submit', (e) => this.handleSignup(e));
        }

        // Logout button
        const logoutBtn = document.getElementById('logout-btn');
        if (logoutBtn) {
            logoutBtn.addEventListener('click', () => this.logout());
        }
    }

    switchTab(tab) {
        const loginTab = document.getElementById('login-tab');
        const signupTab = document.getElementById('signup-tab');
        const loginForm = document.getElementById('login-form');
        const signupForm = document.getElementById('signup-form');

        if (tab === 'login') {
            loginTab.classList.add('active');
            signupTab.classList.remove('active');
            loginForm.classList.add('active');
            signupForm.classList.remove('active');
        } else {
            signupTab.classList.add('active');
            loginTab.classList.remove('active');
            signupForm.classList.add('active');
            loginForm.classList.remove('active');
        }
    }

    async handleLogin(e) {
        e.preventDefault();
        
        const username = document.getElementById('login-username').value;
        const password = document.getElementById('login-password').value;

        if (!username || !password) {
            this.showToast('Please fill in all fields', 'error');
            return;
        }

        try {
            this.showLoading(true);
            const response = await fetch('/api/auth/login', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ username, password }),
            });

            const data = await response.json();

            if (response.ok) {
                this.token = data.token;
                this.currentUser = data.user;
                localStorage.setItem('token', this.token);
                localStorage.setItem('user', JSON.stringify(this.currentUser));
                
                this.showToast(i18n.translate('login_success') || 'Login successful!', 'success');
                this.showDashboard();
            } else {
                this.showToast(data.error || 'Login failed', 'error');
            }
        } catch (error) {
            console.error('Login error:', error);
            this.showToast('Network error. Please try again.', 'error');
        } finally {
            this.showLoading(false);
        }
    }

    async handleSignup(e) {
        e.preventDefault();
        
        const fullName = document.getElementById('signup-name').value;
        const username = document.getElementById('signup-username').value;
        const email = document.getElementById('signup-email').value;
        const role = document.getElementById('signup-role').value;
        const grade = document.getElementById('signup-grade').value;
        const school = document.getElementById('signup-school').value;
        const password = document.getElementById('signup-password').value;
        const confirmPassword = document.getElementById('signup-confirm-password').value;

        // Validation
        if (!fullName || !username || !email || !role || !password || !confirmPassword) {
            this.showToast('Please fill in all required fields', 'error');
            return;
        }

        if (role === 'student' && !grade) {
            this.showToast('Please select a grade for students', 'error');
            return;
        }

        if (password !== confirmPassword) {
            this.showToast('Passwords do not match', 'error');
            return;
        }

        if (password.length < 6) {
            this.showToast('Password must be at least 6 characters', 'error');
            return;
        }

        try {
            this.showLoading(true);
            const response = await fetch('/api/auth/register', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    full_name: fullName,
                    username,
                    email,
                    role,
                    grade: role === 'student' ? grade : null,
                    school: school || null,
                    password,
                }),
            });

            const data = await response.json();

            if (response.ok) {
                this.token = data.token;
                this.currentUser = data.user;
                localStorage.setItem('token', this.token);
                localStorage.setItem('user', JSON.stringify(this.currentUser));
                
                this.showToast(i18n.translate('signup_success') || 'Registration successful!', 'success');
                this.showDashboard();
            } else {
                this.showToast(data.error || 'Registration failed', 'error');
            }
        } catch (error) {
            console.error('Signup error:', error);
            this.showToast('Network error. Please try again.', 'error');
        } finally {
            this.showLoading(false);
        }
    }

    checkAuthStatus() {
        try {
            if (this.token) {
                const userData = localStorage.getItem('user');
                if (userData) {
                    try {
                        this.currentUser = JSON.parse(userData);
                        this.showDashboard();
                    } catch (error) {
                        console.error('Error parsing user data:', error);
                        this.logout();
                    }
                } else {
                    this.logout();
                }
            } else {
                this.showAuthScreen();
            }
        } catch (error) {
            console.error('Error checking auth status:', error);
            this.showAuthScreen();
        }
    }

    showAuthScreen() {
        document.getElementById('auth-screen').classList.add('active');
        document.getElementById('dashboard-screen').classList.remove('active');
        document.getElementById('navbar').style.display = 'none';
        
        // Reset forms
        document.getElementById('login-form').reset();
        document.getElementById('signup-form').reset();
        document.getElementById('grade-group').style.display = 'none';
    }

    showDashboard() {
        document.getElementById('auth-screen').classList.remove('active');
        document.getElementById('dashboard-screen').classList.add('active');
        document.getElementById('navbar').style.display = 'block';
        
        this.updateUserWelcome();
        this.setupDashboard();
    }

    updateUserWelcome() {
        if (this.currentUser) {
            const welcomeText = document.getElementById('user-welcome-text');
            if (welcomeText) {
                const roleText = this.currentUser.role === 'student' 
                    ? i18n.translate('student') || 'Student'
                    : i18n.translate('teacher') || 'Teacher';
                welcomeText.textContent = `${this.currentUser.full_name} (${roleText})`;
            }
        }
    }

    setupDashboard() {
        if (this.currentUser) {
            // Show appropriate dashboard based on role
            const studentDashboard = document.getElementById('student-dashboard');
            const teacherDashboard = document.getElementById('teacher-dashboard');
            
            if (this.currentUser.role === 'student') {
                studentDashboard.style.display = 'block';
                teacherDashboard.style.display = 'none';
                this.loadStudentStats();
            } else {
                studentDashboard.style.display = 'none';
                teacherDashboard.style.display = 'block';
                this.loadTeacherStats();
                // Auto-load analytics for teachers
                this.loadTeacherAnalytics();
            }
        }
    }

    async loadTeacherAnalytics() {
        try {
            const response = await fetch('/api/analytics/students', {
                headers: {
                    'Authorization': `Bearer ${this.token}`,
                },
            });

            if (response.ok) {
                const students = await response.json();
                this.updateTeacherAnalytics(students);
            }
        } catch (error) {
            console.error('Error loading teacher analytics:', error);
        }
    }

    updateTeacherAnalytics(students) {
        // Update analytics overview
        const totalStudents = students.length;
        const activeStudents = students.filter(s => s.total_lessons > 0).length;
        const avgPerformance = students.length > 0 
            ? Math.round(students.reduce((sum, s) => sum + (s.avg_score || 0), 0) / students.length)
            : 0;

        document.getElementById('total-students').textContent = totalStudents;
        document.getElementById('active-students').textContent = activeStudents;
        document.getElementById('avg-performance').textContent = `${avgPerformance}%`;

        // Update students list with more details
        this.updateStudentsList(students);
        
        // Create analytics charts
        this.createAnalyticsCharts(students);
    }

    createAnalyticsCharts(students) {
        // Performance Chart
        const ctx = document.getElementById('performance-chart');
        if (ctx) {
            const labels = students.map(s => s.full_name);
            const scores = students.map(s => Math.round(s.avg_score || 0));
            
            new Chart(ctx, {
                type: 'bar',
                data: {
                    labels: labels,
                    datasets: [{
                        label: 'Average Score (%)',
                        data: scores,
                        backgroundColor: 'rgba(76, 175, 80, 0.8)',
                        borderColor: 'rgba(76, 175, 80, 1)',
                        borderWidth: 1
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    scales: {
                        y: {
                            beginAtZero: true,
                            max: 100
                        }
                    }
                }
            });
        }

        // Subject Distribution Chart
        const subjectCtx = document.getElementById('subject-chart');
        if (subjectCtx) {
            const mathStudents = students.filter(s => s.total_lessons > 0).length;
            const scienceStudents = students.filter(s => s.total_lessons > 0).length;
            
            new Chart(subjectCtx, {
                type: 'doughnut',
                data: {
                    labels: ['Mathematics', 'Science'],
                    datasets: [{
                        data: [mathStudents, scienceStudents],
                        backgroundColor: ['rgba(76, 175, 80, 0.8)', 'rgba(33, 150, 243, 0.8)'],
                        borderColor: ['rgba(76, 175, 80, 1)', 'rgba(33, 150, 243, 1)'],
                        borderWidth: 1
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false
                }
            });
        }
    }

    async loadStudentStats() {
        try {
            const response = await fetch(`/api/progress/${this.currentUser.id}`, {
                headers: {
                    'Authorization': `Bearer ${this.token}`,
                },
            });

            if (response.ok) {
                const progress = await response.json();
                this.updateStudentStats(progress);
            }
        } catch (error) {
            console.error('Error loading student stats:', error);
        }
    }

    async loadTeacherStats() {
        try {
            const response = await fetch('/api/analytics/students', {
                headers: {
                    'Authorization': `Bearer ${this.token}`,
                },
            });

            if (response.ok) {
                const students = await response.json();
                this.updateTeacherStats(students);
            }
        } catch (error) {
            console.error('Error loading teacher stats:', error);
        }
    }

    updateStudentStats(progress) {
        const totalPoints = progress.reduce((sum, p) => sum + (p.score || 0), 0);
        const lessonsCompleted = progress.length;
        const avgScore = lessonsCompleted > 0 ? Math.round(totalPoints / lessonsCompleted) : 0;
        
        document.getElementById('total-points').textContent = totalPoints;
        document.getElementById('lessons-completed').textContent = lessonsCompleted;
        document.getElementById('streak-days').textContent = this.calculateStreak(progress);
        document.getElementById('accuracy-rate').textContent = `${avgScore}%`;
    }

    updateTeacherStats(students) {
        const totalStudents = students.length;
        const activeStudents = students.filter(s => s.total_lessons > 0).length;
        const avgPerformance = students.length > 0 
            ? Math.round(students.reduce((sum, s) => sum + (s.avg_score || 0), 0) / students.length)
            : 0;

        document.getElementById('total-students').textContent = totalStudents;
        document.getElementById('active-students').textContent = activeStudents;
        document.getElementById('avg-performance').textContent = `${avgPerformance}%`;

        this.updateStudentsList(students);
    }

    updateStudentsList(students) {
        const studentsTableBody = document.getElementById('students-table-body');
        if (!studentsTableBody) return;

        studentsTableBody.innerHTML = students.map(student => `
            <tr>
                <td>${student.full_name}</td>
                <td>${student.grade || 'N/A'}</td>
                <td>${student.total_lessons || 0}</td>
                <td>${Math.round(student.avg_score || 0)}%</td>
                <td>${student.total_points || 0}</td>
                <td>${student.last_activity ? new Date(student.last_activity).toLocaleDateString() : 'Never'}</td>
            </tr>
        `).join('');
    }

    calculateStreak(progress) {
        // Simple streak calculation based on consecutive days
        if (progress.length === 0) return 0;
        
        const dates = progress.map(p => new Date(p.completed_at).toDateString());
        const uniqueDates = [...new Set(dates)].sort().reverse();
        
        let streak = 0;
        const today = new Date().toDateString();
        const yesterday = new Date(Date.now() - 86400000).toDateString();
        
        if (uniqueDates.includes(today) || uniqueDates.includes(yesterday)) {
            streak = 1;
            for (let i = 1; i < uniqueDates.length; i++) {
                const currentDate = new Date(uniqueDates[i]);
                const previousDate = new Date(uniqueDates[i - 1]);
                const diffDays = (previousDate - currentDate) / (1000 * 60 * 60 * 24);
                
                if (diffDays === 1) {
                    streak++;
                } else {
                    break;
                }
            }
        }
        
        return streak;
    }

    logout() {
        this.token = null;
        this.currentUser = null;
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        
        // Clear all user-specific content
        this.clearAllUserContent();
        
        this.showAuthScreen();
        this.showToast(i18n.translate('logout_success') || 'Logged out successfully', 'info');
    }

    clearAllUserContent() {
        // Hide all screens except auth
        document.querySelectorAll('.screen').forEach(screen => {
            screen.classList.remove('active');
        });
        
        // Clear dashboard content
        this.clearDashboardContent();
        
        // Clear progress content
        this.clearProgressContent();
        
        // Clear profile content
        this.clearProfileContent();
        
        // Reset navigation
        document.querySelectorAll('.nav-item').forEach(item => {
            item.classList.remove('active');
        });
        
        // Hide navbar
        const navbar = document.getElementById('navbar');
        if (navbar) {
            navbar.style.display = 'none';
        }
    }

    clearDashboardContent() {
        // Clear student stats
        const studentStats = ['total-points', 'lessons-completed', 'streak-days', 'accuracy-rate'];
        studentStats.forEach(id => {
            const element = document.getElementById(id);
            if (element) element.textContent = '0';
        });
        
        // Clear subjects grid
        const subjectsGrid = document.getElementById('subjects-grid');
        if (subjectsGrid) subjectsGrid.innerHTML = '';
        
        // Clear teacher dashboard
        const teacherStats = ['total-students', 'active-students', 'avg-performance'];
        teacherStats.forEach(id => {
            const element = document.getElementById(id);
            if (element) element.textContent = '0';
        });
        
        const studentsList = document.getElementById('students-list');
        if (studentsList) studentsList.innerHTML = '';
    }

    clearProgressContent() {
        const progressHistory = document.getElementById('progress-history');
        if (progressHistory) progressHistory.innerHTML = '';
        
        // Clear progress chart
        if (window.progressChart) {
            window.progressChart.destroy();
            window.progressChart = null;
        }
    }

    clearProfileContent() {
        const profileElements = ['profile-name', 'profile-role', 'profile-username', 'profile-email', 'profile-grade', 'profile-school'];
        profileElements.forEach(id => {
            const element = document.getElementById(id);
            if (element) element.textContent = '';
        });
        
        const achievementsGrid = document.getElementById('achievements-grid');
        if (achievementsGrid) achievementsGrid.innerHTML = '';
    }

    showLoading(show) {
        const loadingScreen = document.getElementById('loading-screen');
        if (loadingScreen) {
            loadingScreen.style.display = show ? 'flex' : 'none';
        }
    }

    showToast(message, type = 'info') {
        const toastContainer = document.getElementById('toast-container');
        if (!toastContainer) return;

        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        toast.textContent = message;

        toastContainer.appendChild(toast);

        // Auto remove after 5 seconds
        setTimeout(() => {
            if (toast.parentNode) {
                toast.parentNode.removeChild(toast);
            }
        }, 5000);
    }

    getCurrentUser() {
        return this.currentUser;
    }

    getToken() {
        return this.token;
    }

    isAuthenticated() {
        return !!this.token && !!this.currentUser;
    }
}

// Initialize authentication manager
const authManager = new AuthManager();

// Export for use in other modules
window.authManager = authManager;
