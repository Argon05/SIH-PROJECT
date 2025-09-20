// Main Application Controller
class App {
    constructor() {
        this.currentScreen = 'auth';
        this.currentSubject = null;
        this.currentLesson = null;
        this.subjects = [];
        this.lessons = [];
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.loadSubjects();
        this.setupNavigation();
    }

    setupEventListeners() {
        // Navigation buttons
        const homeBtn = document.getElementById('home-btn');
        const subjectsBtn = document.getElementById('subjects-btn');
        const progressBtn = document.getElementById('progress-btn');
        const profileBtn = document.getElementById('profile-btn');
        const chatbotBtn = document.getElementById('chatbot-btn');

        if (homeBtn) {
            homeBtn.addEventListener('click', () => this.showScreen('dashboard'));
        }

        if (subjectsBtn) {
            subjectsBtn.addEventListener('click', () => {
                const user = authManager.getCurrentUser();
                if (user && user.role === 'teacher') {
                    this.showScreen('analytics');
                } else {
                    this.showScreen('subjects');
                }
            });
        }

        if (progressBtn) {
            progressBtn.addEventListener('click', () => {
                const user = authManager.getCurrentUser();
                if (user && user.role === 'teacher') {
                    this.showScreen('analytics');
                } else {
                    this.showScreen('progress');
                }
            });
        }

        if (profileBtn) {
            profileBtn.addEventListener('click', () => this.showScreen('profile'));
        }

        if (chatbotBtn) {
            chatbotBtn.addEventListener('click', () => this.openChatbot());
        }

        // Back buttons
        const backToSubjects = document.getElementById('back-to-subjects');
        const backToLessons = document.getElementById('back-to-lessons');

        if (backToSubjects) {
            backToSubjects.addEventListener('click', () => this.showScreen('subjects'));
        }

        if (backToLessons) {
            backToLessons.addEventListener('click', () => this.showScreen('lessons'));
        }

        // Listen for navigation events
        window.addEventListener('navigateToSubject', (event) => {
            this.showSubjectLessons(event.detail.subjectId);
        });

        // Listen for authentication changes
        window.addEventListener('authStateChanged', () => {
            this.handleAuthStateChange();
        });
    }

    setupNavigation() {
        // Update navigation based on current screen
        this.updateNavigation();
    }

    async loadSubjects() {
        try {
            const subjects = await apiManager.getSubjects();
            this.subjects = subjects;
            this.renderSubjects();
        } catch (error) {
            console.error('Error loading subjects:', error);
            this.showToast('Failed to load subjects', 'error');
        }
    }

    renderSubjects() {
        const subjectsGrid = document.getElementById('subjects-grid');
        const subjectsScreenGrid = document.getElementById('subjects-screen-grid');
        
        if (!subjectsGrid && !subjectsScreenGrid) return;

        const subjectHTML = this.subjects.map(subject => `
            <div class="subject-card" data-subject-id="${subject.id}">
                <div class="subject-icon">${subject.icon}</div>
                <h4>${subject.name}</h4>
                <p>${subject.description}</p>
                <div class="subject-stats">
                    <div class="subject-stat">
                        <div class="number" id="lessons-count-${subject.id}">0</div>
                        <div class="label">${i18n.translate('lessons') || 'Lessons'}</div>
                    </div>
                    <div class="subject-stat">
                        <div class="number" id="progress-${subject.id}">0%</div>
                        <div class="label">${i18n.translate('progress') || 'Progress'}</div>
                    </div>
                </div>
            </div>
        `).join('');

        if (subjectsGrid) {
            subjectsGrid.innerHTML = subjectHTML;
        }
        
        if (subjectsScreenGrid) {
            subjectsScreenGrid.innerHTML = subjectHTML;
        }

        // Add click event listeners
        document.querySelectorAll('.subject-card').forEach(card => {
            card.addEventListener('click', () => {
                const subjectId = parseInt(card.dataset.subjectId);
                this.showSubjectLessons(subjectId);
            });
        });

        // Load lesson counts for each subject
        this.loadSubjectStats();
    }

    async loadSubjectStats() {
        for (const subject of this.subjects) {
            try {
                const lessons = await apiManager.getLessons(subject.id);
                
                // Update lesson count
                const lessonsCountEl = document.getElementById(`lessons-count-${subject.id}`);
                if (lessonsCountEl) {
                    lessonsCountEl.textContent = lessons.length;
                }

                // Calculate progress (mock for now)
                const progressEl = document.getElementById(`progress-${subject.id}`);
                if (progressEl) {
                    const progress = Math.floor(Math.random() * 100); // Mock progress
                    progressEl.textContent = `${progress}%`;
                }
            } catch (error) {
                console.error(`Error loading stats for subject ${subject.id}:`, error);
            }
        }
    }

    async showSubjectLessons(subjectId) {
        try {
            this.showLoading(true);
            
            const subject = this.subjects.find(s => s.id === subjectId);
            if (!subject) {
                this.showToast('Subject not found', 'error');
                return;
            }

            this.currentSubject = subject;
            
            // Load lessons for this subject
            const lessons = await apiManager.getLessons(subjectId);
            this.lessons = lessons;
            
            // Update subject title
            const subjectTitle = document.getElementById('subject-title');
            if (subjectTitle) {
                subjectTitle.textContent = `${subject.name} - ${i18n.translate('lessons') || 'Lessons'}`;
            }
            
            // Render lessons
            this.renderLessons();
            
            // Show lessons screen
            this.showScreen('lessons');
            
        } catch (error) {
            console.error('Error loading lessons:', error);
            this.showToast('Failed to load lessons', 'error');
        } finally {
            this.showLoading(false);
        }
    }

    renderLessons() {
        const lessonsGrid = document.getElementById('lessons-grid');
        if (!lessonsGrid) return;

        lessonsGrid.innerHTML = this.lessons.map(lesson => `
            <div class="lesson-card" data-lesson-id="${lesson.id}">
                <div class="lesson-header">
                    <div>
                        <h3 class="lesson-title">${lesson.title}</h3>
                        <span class="lesson-type ${lesson.lesson_type}">${lesson.lesson_type}</span>
                    </div>
                    <div class="lesson-points">${lesson.points} pts</div>
                </div>
                <div class="lesson-content">${lesson.content}</div>
                <div class="lesson-footer">
                    <div class="lesson-difficulty">
                        ${this.renderDifficultyStars(lesson.difficulty_level)}
                    </div>
                    <button class="btn btn-primary start-lesson" data-lesson-id="${lesson.id}">
                        ${lesson.lesson_type === 'quiz' ? (i18n.translate('start_quiz') || 'Start Quiz') : (i18n.translate('start_lesson') || 'Start Lesson')}
                    </button>
                </div>
            </div>
        `).join('');

        // Add click event listeners for lesson buttons
        document.querySelectorAll('.start-lesson').forEach(btn => {
            console.log('Adding click listener to button:', btn.dataset.lessonId);
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const lessonId = parseInt(btn.dataset.lessonId);
                console.log('Button clicked, lesson ID:', lessonId);
                this.startLesson(lessonId);
            });
        });
        
        console.log('Added click listeners to', document.querySelectorAll('.start-lesson').length, 'buttons');
    }

    renderDifficultyStars(level) {
        const stars = [];
        for (let i = 1; i <= 5; i++) {
            const starClass = i <= level ? 'filled' : '';
            stars.push(`<span class="difficulty-star ${starClass}">★</span>`);
        }
        return stars.join('');
    }

    async startLesson(lessonId) {
        try {
            console.log('Starting lesson with ID:', lessonId);
            console.log('Available lessons:', this.lessons);
            
            const lesson = this.lessons.find(l => l.id === lessonId);
            if (!lesson) {
                console.error('Lesson not found in lessons array');
                this.showToast('Lesson not found', 'error');
                return;
            }

            console.log('Found lesson:', lesson);
            this.currentLesson = lesson;

            if (lesson.lesson_type === 'quiz') {
                console.log('Starting quiz for lesson:', lesson.title);
                // Start quiz
                await quizManager.startQuiz(lessonId);
            } else {
                console.log('Starting interactive lesson:', lesson.title);
                // Start interactive lesson
                this.showInteractiveLesson(lesson);
            }

        } catch (error) {
            console.error('Error starting lesson:', error);
            this.showToast('Failed to start lesson: ' + error.message, 'error');
        }
    }

    showInteractiveLesson(lesson) {
        try {
            console.log('Showing interactive lesson:', lesson.title);
            
            // Create a simple lesson screen first
            const lessonContent = `
                <div class="lesson-container">
                    <div class="lesson-header">
                        <button class="btn btn-back" onclick="window.app.backToLessons()">← Back to Lessons</button>
                        <h2>${lesson.title}</h2>
                    </div>
                    
                    <div class="lesson-content">
                        <div class="lesson-main">
                            <div class="lesson-text">
                                <h3>${lesson.title}</h3>
                                <p>${lesson.content}</p>
                            </div>
                            
                            <div class="lesson-interactive">
                                <div class="math-exercises">
                                    <h4>Practice Problems</h4>
                                    <div class="exercise">
                                        <p>What is 15 + 27?</p>
                                        <div class="exercise-options">
                                            <button class="option-btn" onclick="window.app.checkAnswer(1, 42)">42</button>
                                            <button class="option-btn" onclick="window.app.checkAnswer(1, 35)">35</button>
                                            <button class="option-btn" onclick="window.app.checkAnswer(1, 38)">38</button>
                                            <button class="option-btn" onclick="window.app.checkAnswer(1, 45)">45</button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            `;
            
            // Show lesson screen
            document.querySelectorAll('.screen').forEach(screen => {
                screen.classList.remove('active');
            });
            
            const lessonScreen = document.getElementById('lesson-screen');
            if (lessonScreen) {
                lessonScreen.classList.add('active');
                lessonScreen.innerHTML = lessonContent;
                console.log('Lesson screen activated and content loaded');
            } else {
                console.error('Lesson screen element not found');
                this.showToast('Error: Lesson screen not found', 'error');
                return;
            }
            
            console.log('Lesson screen should now be visible');
            
        } catch (error) {
            console.error('Error in showInteractiveLesson:', error);
            this.showToast('Error loading lesson: ' + error.message, 'error');
        }
    }

    createLessonContent(lesson) {
        return `
            <div class="lesson-container">
                <div class="lesson-header">
                    <button class="btn btn-back" onclick="app.backToLessons()">← Back to Lessons</button>
                    <h2>${lesson.title}</h2>
                    <div class="lesson-progress">
                        <div class="progress-bar">
                            <div class="progress-fill" id="lesson-progress" style="width: 0%"></div>
                        </div>
                        <span id="lesson-progress-text">0% Complete</span>
                    </div>
                </div>
                
                <div class="lesson-content">
                    <div class="lesson-main">
                        <div class="lesson-text">
                            <h3>${lesson.title}</h3>
                            <p>${lesson.content}</p>
                        </div>
                        
                        <div class="lesson-interactive" id="lesson-interactive">
                            ${this.getInteractiveContent(lesson)}
                        </div>
                    </div>
                    
                    <div class="lesson-sidebar">
                        <div class="lesson-info">
                            <h4>Lesson Information</h4>
                            <p><strong>Type:</strong> ${lesson.lesson_type}</p>
                            <p><strong>Difficulty:</strong> ${this.getDifficultyStars(lesson.difficulty_level)}</p>
                            <p><strong>Points:</strong> ${lesson.points}</p>
                            <p><strong>Estimated Time:</strong> ${Math.floor(lesson.estimated_time / 60)} minutes</p>
                        </div>
                        
                        <div class="lesson-actions">
                            <button class="btn btn-primary" id="start-practice" onclick="app.startPractice(${lesson.id})">
                                Start Practice
                            </button>
                            <button class="btn btn-secondary" id="take-quiz" onclick="app.takeQuiz(${lesson.id})">
                                Take Quiz
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }

    getInteractiveContent(lesson) {
        if (lesson.subject_id === 1) { // Math
            return `
                <div class="math-exercises">
                    <h4>Practice Problems</h4>
                    <div class="exercise" id="exercise-1">
                        <p>What is 15 + 27?</p>
                        <div class="exercise-options">
                            <button class="option-btn" onclick="app.checkAnswer(1, 42)">42</button>
                            <button class="option-btn" onclick="app.checkAnswer(1, 35)">35</button>
                            <button class="option-btn" onclick="app.checkAnswer(1, 38)">38</button>
                            <button class="option-btn" onclick="app.checkAnswer(1, 45)">45</button>
                        </div>
                    </div>
                    <div class="exercise" id="exercise-2" style="display: none;">
                        <p>What is 8 × 7?</p>
                        <div class="exercise-options">
                            <button class="option-btn" onclick="app.checkAnswer(2, 56)">56</button>
                            <button class="option-btn" onclick="app.checkAnswer(2, 54)">54</button>
                            <button class="option-btn" onclick="app.checkAnswer(2, 58)">58</button>
                            <button class="option-btn" onclick="app.checkAnswer(2, 52)">52</button>
                        </div>
                    </div>
                </div>
            `;
        } else if (lesson.subject_id === 2) { // Science
            return `
                <div class="science-experiments">
                    <h4>Interactive Experiment</h4>
                    <div class="experiment-step">
                        <h5>Step 1: Observation</h5>
                        <p>Look at the diagram below. What do you observe?</p>
                        <div class="experiment-diagram">🌱 → ☀️ → 🌿 (Plant growing with sunlight)</div>
                        <div class="experiment-options">
                            <button class="option-btn" onclick="app.checkAnswer(1, 'photosynthesis')">The plant is growing</button>
                            <button class="option-btn" onclick="app.checkAnswer(1, 'respiration')">The plant is breathing</button>
                            <button class="option-btn" onclick="app.checkAnswer(1, 'digestion')">The plant is eating</button>
                        </div>
                    </div>
                </div>
            `;
        }
        return '<p>Interactive content will be loaded here.</p>';
    }

    createLessonScreen(content) {
        const mainContent = document.getElementById('main-content');
        if (mainContent) {
            const lessonScreen = document.createElement('div');
            lessonScreen.id = 'lesson-screen';
            lessonScreen.className = 'screen';
            lessonScreen.innerHTML = content;
            mainContent.appendChild(lessonScreen);
        }
    }

    checkAnswer(exerciseId, answer) {
        const correctAnswers = {
            1: 42, // Math: 15 + 27
            2: 56, // Math: 8 × 7
            'photosynthesis': 'photosynthesis' // Science
        };
        
        const isCorrect = correctAnswers[exerciseId] === answer;
        
        // Update progress
        this.updateLessonProgress(25);
        
        if (isCorrect) {
            this.showToast('Correct! Well done! 🎉', 'success');
            // Move to next exercise
            setTimeout(() => {
                this.nextExercise(exerciseId);
            }, 1000);
        } else {
            this.showToast('Not quite right. Try again! 💪', 'warning');
        }
    }

    nextExercise(currentId) {
        const current = document.getElementById(`exercise-${currentId}`);
        const next = document.getElementById(`exercise-${currentId + 1}`);
        
        if (current) current.style.display = 'none';
        if (next) {
            next.style.display = 'block';
        } else {
            // All exercises completed
            this.completeLesson(this.currentLesson);
        }
    }

    updateLessonProgress(percentage) {
        const progressBar = document.getElementById('lesson-progress');
        const progressText = document.getElementById('lesson-progress-text');
        
        if (progressBar && progressText) {
            const currentWidth = parseInt(progressBar.style.width) || 0;
            const newWidth = Math.min(currentWidth + percentage, 100);
            progressBar.style.width = `${newWidth}%`;
            progressText.textContent = `${newWidth}% Complete`;
        }
    }

    startPractice(lessonId) {
        this.showToast('Starting practice session...', 'info');
        // Implement practice mode
    }

    takeQuiz(lessonId) {
        quizManager.startQuiz(lessonId);
    }

    backToLessons() {
        try {
            console.log('Going back to lessons');
            const lessonScreen = document.getElementById('lesson-screen');
            const lessonsScreen = document.getElementById('lessons-screen');
            
            if (lessonScreen) {
                lessonScreen.classList.remove('active');
            }
            if (lessonsScreen) {
                lessonsScreen.classList.add('active');
            }
        } catch (error) {
            console.error('Error in backToLessons:', error);
        }
    }

    checkAnswer(exerciseId, answer) {
        try {
            console.log('Checking answer:', exerciseId, answer);
            
            const correctAnswers = {
                1: 42, // Math: 15 + 27
                2: 56, // Math: 8 × 7
                'photosynthesis': 'photosynthesis' // Science
            };
            
            const isCorrect = correctAnswers[exerciseId] === answer;
            
            if (isCorrect) {
                this.showToast('Correct! Well done! 🎉', 'success');
                // Update gamification
                if (window.gamificationManager) {
                    gamificationManager.addPoints(10, 'Correct answer!');
                }
            } else {
                this.showToast('Not quite right. Try again! 💪', 'warning');
            }
        } catch (error) {
            console.error('Error in checkAnswer:', error);
            this.showToast('Error checking answer', 'error');
        }
    }

    // Chatbot methods
    openChatbot() {
        console.log('Opening AI chatbot...');
        if (window.chatbotManager) {
            window.chatbotManager.openChatbot();
        } else {
            console.error('Chatbot manager not initialized');
            this.showToast('Chatbot not available', 'error');
        }
    }

    closeChatbot() {
        if (window.chatbotManager) {
            window.chatbotManager.closeChatbot();
        }
    }

    askQuickQuestion(question) {
        if (window.chatbotManager) {
            window.chatbotManager.askQuickQuestion(question);
        }
    }

    sendChatMessage() {
        if (window.chatbotManager) {
            window.chatbotManager.sendMessage();
        }
    }

    completeLesson(lesson) {
        // Update gamification
        if (window.gamificationManager) {
            gamificationManager.completeLesson(lesson.id, 300); // 5 minutes
        }

        this.showToast(`Lesson completed: ${lesson.title}`, 'success');
        
        // Show completion screen
        this.showLessonCompletion(lesson);
    }

    showLessonCompletion(lesson) {
        const lessonScreen = document.getElementById('lesson-screen');
        if (lessonScreen) {
            lessonScreen.innerHTML = `
                <div class="lesson-completion">
                    <div class="completion-icon">🎉</div>
                    <h2>Lesson Completed!</h2>
                    <h3>${lesson.title}</h3>
                    <p>Great job! You've successfully completed this lesson.</p>
                    <div class="completion-actions">
                        <button class="btn btn-primary" onclick="app.takeQuiz(${lesson.id})">
                            Take Quiz
                        </button>
                        <button class="btn btn-secondary" onclick="app.backToLessons()">
                            Back to Lessons
                        </button>
                    </div>
                </div>
            `;
        }
    }

    showScreen(screenName) {
        // Hide all screens
        document.querySelectorAll('.screen').forEach(screen => {
            screen.classList.remove('active');
        });

        // Show target screen
        const targetScreen = document.getElementById(`${screenName}-screen`);
        if (targetScreen) {
            targetScreen.classList.add('active');
            this.currentScreen = screenName;
            this.updateNavigation();
            
            // Load screen-specific data
            this.loadScreenData(screenName);
        }
    }

    loadScreenData(screenName) {
        switch (screenName) {
            case 'dashboard':
                this.loadDashboardData();
                break;
            case 'progress':
                this.loadProgressData();
                break;
            case 'profile':
                this.loadProfileData();
                break;
        }
    }

    async loadDashboardData() {
        // Dashboard data is loaded by auth manager
        // This method can be used for additional dashboard-specific data
    }

    async loadProgressData() {
        try {
            const user = authManager.getCurrentUser();
            if (!user) return;

            const progress = await apiManager.getProgress(user.id);
            this.renderProgressChart(progress);
            this.renderProgressHistory(progress);
        } catch (error) {
            console.error('Error loading progress:', error);
            this.showToast('Failed to load progress data', 'error');
        }
    }

    renderProgressChart(progress) {
        const ctx = document.getElementById('progress-chart');
        if (!ctx) return;

        // Destroy existing chart if it exists
        if (this.progressChart) {
            this.progressChart.destroy();
        }

        // Prepare data
        const labels = progress.map(p => new Date(p.completed_at).toLocaleDateString());
        const scores = progress.map(p => p.score);

        this.progressChart = new Chart(ctx, {
            type: 'line',
            data: {
                labels: labels,
                datasets: [{
                    label: i18n.translate('quiz_scores') || 'Quiz Scores',
                    data: scores,
                    borderColor: 'rgba(76, 175, 80, 1)',
                    backgroundColor: 'rgba(76, 175, 80, 0.1)',
                    tension: 0.4,
                    fill: true
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    title: {
                        display: true,
                        text: i18n.translate('progress_over_time') || 'Progress Over Time'
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        max: 100
                    }
                }
            }
        });
    }

    renderProgressHistory(progress) {
        const historyContainer = document.getElementById('progress-history');
        if (!historyContainer) return;

        historyContainer.innerHTML = progress.map(p => `
            <div class="progress-item">
                <div class="progress-date">${new Date(p.completed_at).toLocaleDateString()}</div>
                <div class="progress-details">
                    <span class="progress-lesson">${p.lesson_title}</span>
                    <span class="progress-score">${p.score}%</span>
                </div>
                <div class="progress-subject">${p.subject_name}</div>
            </div>
        `).join('');
    }

    async loadProfileData() {
        const user = authManager.getCurrentUser();
        if (!user) return;

        // Update profile information
        const profileName = document.getElementById('profile-name');
        const profileRole = document.getElementById('profile-role');
        const profileUsername = document.getElementById('profile-username');
        const profileEmail = document.getElementById('profile-email');
        const profileGrade = document.getElementById('profile-grade');
        const profileSchool = document.getElementById('profile-school');
        const profileGradeItem = document.getElementById('profile-grade-item');

        if (profileName) profileName.textContent = user.full_name;
        if (profileRole) profileRole.textContent = user.role === 'student' ? (i18n.translate('student') || 'Student') : (i18n.translate('teacher') || 'Teacher');
        if (profileUsername) profileUsername.textContent = user.username;
        if (profileEmail) profileEmail.textContent = user.email;
        if (profileGrade) profileGrade.textContent = user.grade ? `Grade ${user.grade}` : 'N/A';
        if (profileSchool) profileSchool.textContent = user.school || 'No school';
        
        if (profileGradeItem) {
            profileGradeItem.style.display = user.role === 'student' ? 'block' : 'none';
        }

        // Load achievements
        if (window.gamificationManager) {
            gamificationManager.updateAchievementsUI();
        }
    }

    updateNavigation() {
        document.querySelectorAll('.nav-item').forEach(item => {
            item.classList.remove('active');
        });

        const activeBtn = document.getElementById(`${this.currentScreen}-btn`);
        if (activeBtn) {
            activeBtn.classList.add('active');
        }
    }

    handleAuthStateChange() {
        // Handle authentication state changes
        if (authManager.isAuthenticated()) {
            this.showScreen('dashboard');
        } else {
            this.showScreen('auth');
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
}

// Initialize the application
document.addEventListener('DOMContentLoaded', () => {
    // Use error handler for safe initialization
    setTimeout(() => {
        if (window.errorHandler) {
            window.errorHandler.safeInit();
        }
        
        // Initialize app components
        try {
            const app = new App();
            window.app = app;
            
            // Update API manager token when authentication changes
            const updateToken = () => {
                if (window.authManager && window.apiManager) {
                    const token = authManager.getToken();
                    if (token) {
                        apiManager.setToken(token);
                    }
                }
            };
            
            // Listen for authentication changes
            window.addEventListener('authStateChanged', updateToken);
            
            // Initial token update
            updateToken();
            
            console.log('Smart Learning Platform initialized successfully!');
        } catch (error) {
            console.error('Error initializing app:', error);
            // Show auth screen as fallback
            const authScreen = document.getElementById('auth-screen');
            const loadingScreen = document.getElementById('loading-screen');
            if (authScreen && loadingScreen) {
                loadingScreen.style.display = 'none';
                authScreen.classList.add('active');
            }
        }
    }, 1000);
});
