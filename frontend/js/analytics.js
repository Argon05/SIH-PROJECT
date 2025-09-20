// Analytics System for Teachers
class AnalyticsManager {
    constructor() {
        this.charts = {};
        this.studentData = [];
        this.init();
    }

    init() {
        this.setupEventListeners();
    }

    setupEventListeners() {
        // Analytics button
        const analyticsBtn = document.getElementById('analytics-btn');
        if (analyticsBtn) {
            analyticsBtn.addEventListener('click', () => this.showAnalytics());
        }

        // Back button
        const backBtn = document.getElementById('back-to-dashboard');
        if (backBtn) {
            backBtn.addEventListener('click', () => this.backToDashboard());
        }
    }

    async showAnalytics() {
        try {
            this.showLoading(true);
            
            // Get student analytics data
            const students = await apiManager.getStudentAnalytics();
            this.studentData = students;
            
            // Show analytics screen
            document.getElementById('analytics-screen').classList.add('active');
            document.getElementById('teacher-dashboard').style.display = 'none';
            
            // Update navigation
            this.updateNavigation();
            
            // Create charts
            await this.createCharts();
            this.updateStudentsTable();
            
        } catch (error) {
            console.error('Error loading analytics:', error);
            this.showToast('Failed to load analytics data', 'error');
        } finally {
            this.showLoading(false);
        }
    }

    async createCharts() {
        // Performance Overview Chart
        await this.createPerformanceChart();
        
        // Subject Distribution Chart
        await this.createSubjectChart();
    }

    async createPerformanceChart() {
        const ctx = document.getElementById('performance-chart');
        if (!ctx) return;

        // Destroy existing chart if it exists
        if (this.charts.performance) {
            this.charts.performance.destroy();
        }

        // Prepare data
        const labels = this.studentData.map(student => student.full_name);
        const avgScores = this.studentData.map(student => Math.round(student.avg_score || 0));
        const totalPoints = this.studentData.map(student => student.total_points || 0);

        this.charts.performance = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: labels,
                datasets: [
                    {
                        label: i18n.translate('avg_score') || 'Average Score',
                        data: avgScores,
                        backgroundColor: 'rgba(76, 175, 80, 0.8)',
                        borderColor: 'rgba(76, 175, 80, 1)',
                        borderWidth: 1,
                        yAxisID: 'y'
                    },
                    {
                        label: i18n.translate('total_points') || 'Total Points',
                        data: totalPoints,
                        backgroundColor: 'rgba(33, 150, 243, 0.8)',
                        borderColor: 'rgba(33, 150, 243, 1)',
                        borderWidth: 1,
                        yAxisID: 'y1'
                    }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    title: {
                        display: true,
                        text: i18n.translate('student_performance') || 'Student Performance Overview'
                    },
                    legend: {
                        display: true,
                        position: 'top'
                    }
                },
                scales: {
                    y: {
                        type: 'linear',
                        display: true,
                        position: 'left',
                        title: {
                            display: true,
                            text: i18n.translate('avg_score') || 'Average Score (%)'
                        },
                        min: 0,
                        max: 100
                    },
                    y1: {
                        type: 'linear',
                        display: true,
                        position: 'right',
                        title: {
                            display: true,
                            text: i18n.translate('total_points') || 'Total Points'
                        },
                        grid: {
                            drawOnChartArea: false,
                        },
                    }
                }
            }
        });
    }

    async createSubjectChart() {
        const ctx = document.getElementById('subject-chart');
        if (!ctx) return;

        // Destroy existing chart if it exists
        if (this.charts.subject) {
            this.charts.subject.destroy();
        }

        // Calculate subject distribution
        const mathStudents = this.studentData.filter(s => s.total_lessons > 0).length;
        const scienceStudents = this.studentData.filter(s => s.total_lessons > 0).length;
        
        // For now, we'll use mock data since we don't have subject-specific progress
        const subjectData = {
            labels: [
                i18n.translate('mathematics') || 'Mathematics',
                i18n.translate('science') || 'Science'
            ],
            datasets: [{
                data: [mathStudents, scienceStudents],
                backgroundColor: [
                    'rgba(76, 175, 80, 0.8)',
                    'rgba(33, 150, 243, 0.8)'
                ],
                borderColor: [
                    'rgba(76, 175, 80, 1)',
                    'rgba(33, 150, 243, 1)'
                ],
                borderWidth: 1
            }]
        };

        this.charts.subject = new Chart(ctx, {
            type: 'doughnut',
            data: subjectData,
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    title: {
                        display: true,
                        text: i18n.translate('subject_participation') || 'Subject Participation'
                    },
                    legend: {
                        display: true,
                        position: 'bottom'
                    }
                }
            }
        });
    }

    updateStudentsTable() {
        const tableBody = document.getElementById('students-table-body');
        if (!tableBody) return;

        tableBody.innerHTML = this.studentData.map(student => `
            <tr>
                <td>${student.full_name}</td>
                <td>${student.grade || 'N/A'}</td>
                <td>${student.total_lessons || 0}</td>
                <td>${Math.round(student.avg_score || 0)}%</td>
                <td>${student.total_points || 0}</td>
            </tr>
        `).join('');
    }

    backToDashboard() {
        document.getElementById('analytics-screen').classList.remove('active');
        document.getElementById('teacher-dashboard').style.display = 'block';
        
        // Update navigation
        this.updateNavigation();
    }

    updateNavigation() {
        document.querySelectorAll('.nav-item').forEach(item => {
            item.classList.remove('active');
        });
        
        const subjectsBtn = document.getElementById('subjects-btn');
        if (subjectsBtn) {
            subjectsBtn.classList.add('active');
        }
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

    // Export analytics data
    exportAnalytics() {
        const data = {
            students: this.studentData,
            exportDate: new Date().toISOString(),
            totalStudents: this.studentData.length,
            activeStudents: this.studentData.filter(s => s.total_lessons > 0).length,
            averagePerformance: this.studentData.length > 0 
                ? Math.round(this.studentData.reduce((sum, s) => sum + (s.avg_score || 0), 0) / this.studentData.length)
                : 0
        };

        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `analytics_${new Date().toISOString().split('T')[0]}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    }

    // Get analytics summary
    getAnalyticsSummary() {
        const totalStudents = this.studentData.length;
        const activeStudents = this.studentData.filter(s => s.total_lessons > 0).length;
        const averageScore = totalStudents > 0 
            ? Math.round(this.studentData.reduce((sum, s) => sum + (s.avg_score || 0), 0) / totalStudents)
            : 0;
        const totalPoints = this.studentData.reduce((sum, s) => sum + (s.total_points || 0), 0);

        return {
            totalStudents,
            activeStudents,
            averageScore,
            totalPoints,
            engagementRate: totalStudents > 0 ? Math.round((activeStudents / totalStudents) * 100) : 0
        };
    }
}

// Initialize analytics manager
const analyticsManager = new AnalyticsManager();

// Export for use in other modules
window.analyticsManager = analyticsManager;
