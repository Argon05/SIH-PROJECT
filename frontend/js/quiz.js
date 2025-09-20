// Quiz System
class QuizManager {
    constructor() {
        this.currentQuiz = null;
        this.currentQuestionIndex = 0;
        this.userAnswers = [];
        this.startTime = null;
        this.init();
    }

    init() {
        this.setupEventListeners();
    }

    setupEventListeners() {
        // Quiz navigation buttons
        const nextBtn = document.getElementById('next-question');
        const finishBtn = document.getElementById('finish-quiz');
        
        if (nextBtn) {
            nextBtn.addEventListener('click', () => this.nextQuestion());
        }
        
        if (finishBtn) {
            finishBtn.addEventListener('click', () => this.finishQuiz());
        }
    }

    async startQuiz(lessonId) {
        try {
            this.showLoading(true);
            
            // Get questions for the lesson
            const questions = await apiManager.getQuestions(lessonId);
            
            if (questions.length === 0) {
                this.showToast('No questions available for this lesson', 'error');
                return;
            }

            // Initialize quiz
            this.currentQuiz = {
                lessonId: lessonId,
                questions: questions,
                totalQuestions: questions.length,
            };
            this.currentQuestionIndex = 0;
            this.userAnswers = [];
            this.startTime = Date.now();

            // Show quiz screen
            this.showQuizScreen();
            this.displayCurrentQuestion();

        } catch (error) {
            console.error('Error starting quiz:', error);
            this.showToast('Failed to load quiz questions', 'error');
        } finally {
            this.showLoading(false);
        }
    }

    showQuizScreen() {
        // Hide other screens
        document.querySelectorAll('.screen').forEach(screen => {
            screen.classList.remove('active');
        });
        
        // Show quiz screen
        document.getElementById('quiz-screen').classList.add('active');
        
        // Update navigation
        this.updateNavigation();
    }

    displayCurrentQuestion() {
        if (!this.currentQuiz || this.currentQuestionIndex >= this.currentQuiz.questions.length) {
            return;
        }

        const question = this.currentQuiz.questions[this.currentQuestionIndex];
        const questionText = document.getElementById('question-text');
        const optionsContainer = document.getElementById('options-container');
        const progressFill = document.getElementById('quiz-progress-fill');
        const progressText = document.getElementById('quiz-progress-text');

        // Update question text
        if (questionText) {
            questionText.textContent = question.question_text;
        }

        // Update progress
        const progress = ((this.currentQuestionIndex + 1) / this.currentQuiz.totalQuestions) * 100;
        if (progressFill) {
            progressFill.style.width = `${progress}%`;
        }
        if (progressText) {
            progressText.textContent = `${this.currentQuestionIndex + 1}/${this.currentQuiz.totalQuestions}`;
        }

        // Create options
        if (optionsContainer) {
            optionsContainer.innerHTML = '';
            
            try {
                const options = JSON.parse(question.options);
                
                options.forEach((option, index) => {
                    const optionBtn = document.createElement('button');
                    optionBtn.className = 'option-btn';
                    optionBtn.textContent = option;
                    optionBtn.dataset.index = index;
                    
                    optionBtn.addEventListener('click', () => this.selectOption(index));
                    
                    optionsContainer.appendChild(optionBtn);
                });
            } catch (error) {
                console.error('Error parsing options:', error);
                this.showToast('Error loading question options', 'error');
            }
        }

        // Update navigation buttons
        this.updateNavigationButtons();
    }

    selectOption(optionIndex) {
        // Remove previous selection
        const previousSelected = document.querySelector('.option-btn.selected');
        if (previousSelected) {
            previousSelected.classList.remove('selected');
        }

        // Select new option
        const selectedOption = document.querySelector(`[data-index="${optionIndex}"]`);
        if (selectedOption) {
            selectedOption.classList.add('selected');
        }

        // Store answer
        this.userAnswers[this.currentQuestionIndex] = optionIndex;

        // Enable next button
        this.updateNavigationButtons();
    }

    updateNavigationButtons() {
        const nextBtn = document.getElementById('next-question');
        const finishBtn = document.getElementById('finish-quiz');
        
        if (!nextBtn || !finishBtn) return;

        const hasAnswer = this.userAnswers[this.currentQuestionIndex] !== undefined;
        const isLastQuestion = this.currentQuestionIndex === this.currentQuiz.totalQuestions - 1;

        if (isLastQuestion) {
            nextBtn.style.display = 'none';
            finishBtn.style.display = hasAnswer ? 'block' : 'none';
        } else {
            finishBtn.style.display = 'none';
            nextBtn.style.display = hasAnswer ? 'block' : 'none';
        }
    }

    nextQuestion() {
        if (this.currentQuestionIndex < this.currentQuiz.totalQuestions - 1) {
            this.currentQuestionIndex++;
            this.displayCurrentQuestion();
        }
    }

    async finishQuiz() {
        if (!this.currentQuiz) return;

        const endTime = Date.now();
        const timeSpent = Math.round((endTime - this.startTime) / 1000); // in seconds

        // Calculate score
        let correctAnswers = 0;
        this.currentQuiz.questions.forEach((question, index) => {
            const userAnswer = this.userAnswers[index];
            if (userAnswer === question.correct_answer) {
                correctAnswers++;
            }
        });

        const score = Math.round((correctAnswers / this.currentQuiz.totalQuestions) * 100);

        // Show results
        this.showQuizResults(correctAnswers, this.currentQuiz.totalQuestions, score, timeSpent);

        // Save progress
        try {
            await apiManager.saveProgress(this.currentQuiz.lessonId, score, timeSpent);
            
            // Update gamification
            if (window.gamificationManager) {
                gamificationManager.completeQuiz(correctAnswers, this.currentQuiz.totalQuestions, this.getSubjectId());
            }
        } catch (error) {
            console.error('Error saving progress:', error);
        }
    }

    showQuizResults(correct, total, score, timeSpent) {
        const quizContent = document.querySelector('.quiz-content');
        if (!quizContent) return;

        const timeMinutes = Math.floor(timeSpent / 60);
        const timeSeconds = timeSpent % 60;

        quizContent.innerHTML = `
            <div class="quiz-results">
                <div class="results-header">
                    <h2>${i18n.translate('quiz_completed') || 'Quiz Completed!'}</h2>
                    <div class="results-icon">${score >= 80 ? '🎉' : score >= 60 ? '👍' : '📚'}</div>
                </div>
                
                <div class="results-stats">
                    <div class="stat-item">
                        <span class="stat-label">${i18n.translate('score') || 'Score'}:</span>
                        <span class="stat-value">${score}%</span>
                    </div>
                    <div class="stat-item">
                        <span class="stat-label">${i18n.translate('correct_answers') || 'Correct'}:</span>
                        <span class="stat-value">${correct}/${total}</span>
                    </div>
                    <div class="stat-item">
                        <span class="stat-label">${i18n.translate('time_taken') || 'Time'}:</span>
                        <span class="stat-value">${timeMinutes}:${timeSeconds.toString().padStart(2, '0')}</span>
                    </div>
                </div>

                <div class="results-message">
                    ${this.getResultsMessage(score)}
                </div>

                <div class="results-actions">
                    <button class="btn btn-primary" onclick="quizManager.retakeQuiz()">
                        ${i18n.translate('retake_quiz') || 'Retake Quiz'}
                    </button>
                    <button class="btn btn-secondary" onclick="quizManager.backToLessons()">
                        ${i18n.translate('back_to_lessons') || 'Back to Lessons'}
                    </button>
                </div>
            </div>
        `;
    }

    getResultsMessage(score) {
        if (score >= 90) {
            return i18n.translate('excellent_work') || 'Excellent work! You have mastered this topic! 🌟';
        } else if (score >= 80) {
            return i18n.translate('great_job') || 'Great job! You have a good understanding of this topic! 👍';
        } else if (score >= 60) {
            return i18n.translate('good_effort') || 'Good effort! Keep practicing to improve! 📚';
        } else {
            return i18n.translate('keep_practicing') || 'Keep practicing! Review the lesson and try again! 💪';
        }
    }

    retakeQuiz() {
        if (this.currentQuiz) {
            this.currentQuestionIndex = 0;
            this.userAnswers = [];
            this.startTime = Date.now();
            this.displayCurrentQuestion();
        }
    }

    backToLessons() {
        // Navigate back to lessons screen
        document.getElementById('quiz-screen').classList.remove('active');
        document.getElementById('lessons-screen').classList.add('active');
    }

    updateNavigation() {
        // Update navigation to show current screen
        document.querySelectorAll('.nav-item').forEach(item => {
            item.classList.remove('active');
        });
        
        const subjectsBtn = document.getElementById('subjects-btn');
        if (subjectsBtn) {
            subjectsBtn.classList.add('active');
        }
    }

    getSubjectId() {
        // This would need to be passed from the lesson or determined from context
        // For now, return a default value
        return 1; // Math subject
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

// Initialize quiz manager
const quizManager = new QuizManager();

// Export for use in other modules
window.quizManager = quizManager;
