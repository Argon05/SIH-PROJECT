// Gamification System
class GamificationManager {
    constructor() {
        this.points = 0;
        this.badges = [];
        this.streak = 0;
        this.level = 1;
        this.experience = 0;
        this.achievements = [];
        this.dailyChallenges = [];
        this.init();
    }

    init() {
        this.loadUserProgress();
        this.setupEventListeners();
        this.generateDailyChallenges();
    }

    setupEventListeners() {
        // Daily challenge button
        const challengeBtn = document.querySelector('.btn-challenge');
        if (challengeBtn) {
            challengeBtn.addEventListener('click', () => this.startDailyChallenge());
        }
    }

    loadUserProgress() {
        const savedProgress = localStorage.getItem('gamification_progress');
        if (savedProgress) {
            const progress = JSON.parse(savedProgress);
            this.points = progress.points || 0;
            this.badges = progress.badges || [];
            this.streak = progress.streak || 0;
            this.level = progress.level || 1;
            this.experience = progress.experience || 0;
            this.achievements = progress.achievements || [];
        }
        this.updateUI();
    }

    saveUserProgress() {
        const progress = {
            points: this.points,
            badges: this.badges,
            streak: this.streak,
            level: this.level,
            experience: this.experience,
            achievements: this.achievements,
        };
        localStorage.setItem('gamification_progress', JSON.stringify(progress));
    }

    addPoints(points, reason = '') {
        try {
            this.points += points;
            this.experience += points;
            
            // Check for level up
            const newLevel = Math.floor(this.experience / 100) + 1;
            if (newLevel > this.level) {
                this.level = newLevel;
                this.showLevelUpNotification();
            }

            // Check for achievements
            this.checkAchievements();

            this.saveUserProgress();
            this.updateUI();
            this.showPointsNotification(points, reason);
        } catch (error) {
            console.error('Error adding points:', error);
        }
    }

    addBadge(badgeName, badgeIcon, description) {
        if (!this.badges.find(b => b.name === badgeName)) {
            const badge = {
                name: badgeName,
                icon: badgeIcon,
                description: description,
                earnedAt: new Date().toISOString(),
            };
            this.badges.push(badge);
            this.showBadgeNotification(badge);
            this.saveUserProgress();
        }
    }

    addAchievement(achievementType, achievementName, points = 0) {
        const achievement = {
            type: achievementType,
            name: achievementName,
            points: points,
            earnedAt: new Date().toISOString(),
        };
        this.achievements.push(achievement);
        this.addPoints(points, `Achievement: ${achievementName}`);
    }

    checkAchievements() {
        // Points-based achievements
        if (this.points >= 100 && !this.hasAchievement('first_hundred')) {
            this.addAchievement('points', 'First Hundred', 25);
            this.addBadge('First Hundred', '💯', 'Earned your first 100 points!');
        }

        if (this.points >= 500 && !this.hasAchievement('five_hundred')) {
            this.addAchievement('points', 'Half Thousand', 50);
            this.addBadge('Half Thousand', '🔥', 'Earned 500 points!');
        }

        if (this.points >= 1000 && !this.hasAchievement('thousand')) {
            this.addAchievement('points', 'Thousand Points', 100);
            this.addBadge('Thousand Points', '⭐', 'Earned 1000 points!');
        }

        // Streak achievements
        if (this.streak >= 7 && !this.hasAchievement('week_streak')) {
            this.addAchievement('streak', 'Week Warrior', 50);
            this.addBadge('Week Warrior', '📅', '7-day learning streak!');
        }

        if (this.streak >= 30 && !this.hasAchievement('month_streak')) {
            this.addAchievement('streak', 'Monthly Master', 100);
            this.addBadge('Monthly Master', '🏆', '30-day learning streak!');
        }

        // Level achievements
        if (this.level >= 5 && !this.hasAchievement('level_five')) {
            this.addAchievement('level', 'Level 5 Master', 75);
            this.addBadge('Level 5 Master', '🎯', 'Reached level 5!');
        }

        if (this.level >= 10 && !this.hasAchievement('level_ten')) {
            this.addAchievement('level', 'Level 10 Legend', 150);
            this.addBadge('Level 10 Legend', '👑', 'Reached level 10!');
        }
    }

    hasAchievement(achievementType) {
        return this.achievements.some(a => a.type === achievementType);
    }

    updateStreak() {
        const today = new Date().toDateString();
        const lastActivity = localStorage.getItem('last_activity_date');
        
        if (lastActivity !== today) {
            const yesterday = new Date(Date.now() - 86400000).toDateString();
            
            if (lastActivity === yesterday) {
                this.streak++;
            } else if (lastActivity !== today) {
                this.streak = 1; // Reset streak if not consecutive
            }
            
            localStorage.setItem('last_activity_date', today);
            this.saveUserProgress();
        }
    }

    generateDailyChallenges() {
        const challenges = [
            {
                id: 'math_quiz',
                title: i18n.translate('math_quiz_challenge') || 'Complete 5 Math Problems',
                description: i18n.translate('earn_bonus_points') || 'Earn 50 bonus points!',
                icon: '⚡',
                points: 50,
                target: 5,
                type: 'math_questions',
                completed: 0,
            },
            {
                id: 'science_exploration',
                title: 'Explore Science Concepts',
                description: 'Complete 3 science lessons',
                icon: '🔬',
                points: 75,
                target: 3,
                type: 'science_lessons',
                completed: 0,
            },
            {
                id: 'perfect_score',
                title: 'Perfect Score Challenge',
                description: 'Get 100% on any quiz',
                icon: '🎯',
                points: 100,
                target: 1,
                type: 'perfect_quiz',
                completed: 0,
            },
        ];

        this.dailyChallenges = challenges;
        this.loadChallengeProgress();
    }

    loadChallengeProgress() {
        const savedChallenges = localStorage.getItem('daily_challenges');
        if (savedChallenges) {
            const saved = JSON.parse(savedChallenges);
            this.dailyChallenges = this.dailyChallenges.map(challenge => {
                const savedChallenge = saved.find(s => s.id === challenge.id);
                return savedChallenge ? { ...challenge, ...savedChallenge } : challenge;
            });
        }
        this.updateChallengeUI();
    }

    saveChallengeProgress() {
        localStorage.setItem('daily_challenges', JSON.stringify(this.dailyChallenges));
    }

    updateChallengeUI() {
        const challengeCard = document.querySelector('.challenge-card');
        if (!challengeCard || this.dailyChallenges.length === 0) return;

        const challenge = this.dailyChallenges[0]; // Show first challenge
        const challengeIcon = challengeCard.querySelector('.challenge-icon');
        const challengeTitle = challengeCard.querySelector('h4');
        const challengeDesc = challengeCard.querySelector('p');
        const challengeBtn = challengeCard.querySelector('.btn-challenge');

        if (challengeIcon) challengeIcon.textContent = challenge.icon;
        if (challengeTitle) challengeTitle.textContent = challenge.title;
        if (challengeDesc) challengeDesc.textContent = challenge.description;
        
        if (challengeBtn) {
            if (challenge.completed >= challenge.target) {
                challengeBtn.textContent = i18n.translate('completed') || 'Completed!';
                challengeBtn.disabled = true;
                challengeBtn.classList.add('completed');
            } else {
                challengeBtn.textContent = i18n.translate('start_challenge') || 'Start Challenge';
                challengeBtn.disabled = false;
                challengeBtn.classList.remove('completed');
            }
        }
    }

    startDailyChallenge() {
        if (this.dailyChallenges.length === 0) return;
        
        const challenge = this.dailyChallenges[0];
        if (challenge.completed >= challenge.target) {
            this.showToast('Challenge already completed!', 'info');
            return;
        }

        // Navigate to appropriate subject/lesson based on challenge type
        if (challenge.type === 'math_questions') {
            this.navigateToSubject(1); // Math subject ID
        } else if (challenge.type === 'science_lessons') {
            this.navigateToSubject(2); // Science subject ID
        }
    }

    navigateToSubject(subjectId) {
        // This will be handled by the main app navigation
        window.dispatchEvent(new CustomEvent('navigateToSubject', { detail: { subjectId } }));
    }

    updateChallengeProgress(challengeType, amount = 1) {
        const challenge = this.dailyChallenges.find(c => c.type === challengeType);
        if (challenge) {
            challenge.completed += amount;
            
            if (challenge.completed >= challenge.target) {
                this.addPoints(challenge.points, `Daily Challenge: ${challenge.title}`);
                this.showToast(`Daily challenge completed! +${challenge.points} points`, 'success');
            }
            
            this.saveChallengeProgress();
            this.updateChallengeUI();
        }
    }

    updateUI() {
        // Update points display
        const pointsElement = document.getElementById('total-points');
        if (pointsElement) {
            pointsElement.textContent = this.points;
        }

        // Update streak display
        const streakElement = document.getElementById('streak-days');
        if (streakElement) {
            streakElement.textContent = this.streak;
        }

        // Update level display (if exists)
        const levelElement = document.getElementById('user-level');
        if (levelElement) {
            levelElement.textContent = `Level ${this.level}`;
        }

        // Update achievements
        this.updateAchievementsUI();
    }

    updateAchievementsUI() {
        const achievementsGrid = document.getElementById('achievements-grid');
        if (!achievementsGrid) return;

        const allAchievements = [
            { name: 'First Hundred', icon: '💯', description: 'Earn 100 points', earned: this.hasAchievement('first_hundred') },
            { name: 'Half Thousand', icon: '🔥', description: 'Earn 500 points', earned: this.hasAchievement('five_hundred') },
            { name: 'Thousand Points', icon: '⭐', description: 'Earn 1000 points', earned: this.hasAchievement('thousand') },
            { name: 'Week Warrior', icon: '📅', description: '7-day streak', earned: this.hasAchievement('week_streak') },
            { name: 'Monthly Master', icon: '🏆', description: '30-day streak', earned: this.hasAchievement('month_streak') },
            { name: 'Level 5 Master', icon: '🎯', description: 'Reach level 5', earned: this.hasAchievement('level_five') },
            { name: 'Level 10 Legend', icon: '👑', description: 'Reach level 10', earned: this.hasAchievement('level_ten') },
            { name: 'Perfect Score', icon: '🎯', description: 'Get 100% on quiz', earned: this.hasAchievement('perfect_score') },
        ];

        achievementsGrid.innerHTML = allAchievements.map(achievement => `
            <div class="achievement-card ${achievement.earned ? 'earned' : ''}">
                <div class="achievement-icon">${achievement.icon}</div>
                <div class="achievement-name">${achievement.name}</div>
                <div class="achievement-desc">${achievement.description}</div>
            </div>
        `).join('');
    }

    showPointsNotification(points, reason) {
        const notification = document.createElement('div');
        notification.className = 'points-notification';
        notification.innerHTML = `
            <div class="notification-content">
                <span class="points-icon">⭐</span>
                <span class="points-text">+${points} points</span>
                ${reason ? `<span class="points-reason">${reason}</span>` : ''}
            </div>
        `;

        document.body.appendChild(notification);

        // Animate notification
        setTimeout(() => {
            notification.classList.add('show');
        }, 100);

        // Remove notification
        setTimeout(() => {
            notification.classList.remove('show');
            setTimeout(() => {
                if (notification.parentNode) {
                    notification.parentNode.removeChild(notification);
                }
            }, 300);
        }, 3000);
    }

    showBadgeNotification(badge) {
        const notification = document.createElement('div');
        notification.className = 'badge-notification';
        notification.innerHTML = `
            <div class="notification-content">
                <span class="badge-icon">${badge.icon}</span>
                <div class="badge-info">
                    <span class="badge-title">New Badge!</span>
                    <span class="badge-name">${badge.name}</span>
                    <span class="badge-desc">${badge.description}</span>
                </div>
            </div>
        `;

        document.body.appendChild(notification);

        // Animate notification
        setTimeout(() => {
            notification.classList.add('show');
        }, 100);

        // Remove notification
        setTimeout(() => {
            notification.classList.remove('show');
            setTimeout(() => {
                if (notification.parentNode) {
                    notification.parentNode.removeChild(notification);
                }
            }, 300);
        }, 5000);
    }

    showLevelUpNotification() {
        try {
            const notification = document.createElement('div');
            notification.className = 'levelup-notification';
            notification.innerHTML = `
                <div class="notification-content">
                    <span class="levelup-icon">🎉</span>
                    <div class="levelup-info">
                        <span class="levelup-title">Level Up!</span>
                        <span class="levelup-level">Level ${this.level}</span>
                    </div>
                </div>
            `;

            document.body.appendChild(notification);

            // Animate notification
            setTimeout(() => {
                notification.classList.add('show');
            }, 100);

            // Remove notification
            setTimeout(() => {
                notification.classList.remove('show');
                setTimeout(() => {
                    if (notification.parentNode) {
                        notification.parentNode.removeChild(notification);
                    }
                }, 300);
            }, 4000);
        } catch (error) {
            console.error('Error showing level up notification:', error);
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

    // Public methods for external use
    completeQuiz(score, totalQuestions, subjectId) {
        const points = Math.round((score / totalQuestions) * 50); // Base points
        const bonusPoints = score === totalQuestions ? 25 : 0; // Perfect score bonus
        
        this.addPoints(points + bonusPoints, 'Quiz completed');
        
        if (score === totalQuestions) {
            this.addAchievement('perfect_score', 'Perfect Score', 50);
        }

        // Update daily challenge progress
        if (subjectId === 1) { // Math
            this.updateChallengeProgress('math_questions', 1);
        } else if (subjectId === 2) { // Science
            this.updateChallengeProgress('science_lessons', 1);
        }

        this.updateStreak();
    }

    completeLesson(lessonId, timeSpent) {
        const points = Math.round(20 + (timeSpent / 60) * 5); // Base 20 points + time bonus
        this.addPoints(points, 'Lesson completed');
        this.updateStreak();
    }

    getStats() {
        return {
            points: this.points,
            level: this.level,
            experience: this.experience,
            streak: this.streak,
            badges: this.badges.length,
            achievements: this.achievements.length,
        };
    }
}

// Initialize gamification manager
const gamificationManager = new GamificationManager();

// Export for use in other modules
window.gamificationManager = gamificationManager;
