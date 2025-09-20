// Internationalization (i18n) System
class I18n {
    constructor() {
        this.currentLanguage = 'en';
        this.translations = {};
        this.loadTranslations();
    }

    async loadTranslations() {
        try {
            const enResponse = await fetch('/i18n/en.json');
            const hiResponse = await fetch('/i18n/hi.json');
            
            if (enResponse.ok && hiResponse.ok) {
                this.translations.en = await enResponse.json();
                this.translations.hi = await hiResponse.json();
            } else {
                throw new Error('Translation files not found');
            }
            
            // Set initial language from localStorage or default to English
            const savedLang = localStorage.getItem('language') || 'en';
            this.setLanguage(savedLang);
        } catch (error) {
            console.error('Error loading translations:', error);
            // Fallback to English
            this.translations.en = this.getFallbackTranslations();
            this.translations.hi = this.getFallbackTranslations();
            this.setLanguage('en');
        }
    }

    getFallbackTranslations() {
        return {
            "app_name": "Smart Learning",
            "loading": "Loading...",
            "home": "Home",
            "subjects": "Subjects",
            "progress": "Progress",
            "profile": "Profile",
            "logout": "Logout",
            "login": "Login",
            "signup": "Sign Up",
            "username_email": "Username/Email",
            "password": "Password",
            "full_name": "Full Name",
            "username": "Username",
            "email": "Email",
            "role": "Role",
            "select_role": "Select Role",
            "student": "Student",
            "teacher": "Teacher",
            "grade": "Grade",
            "select_grade": "Select Grade",
            "grade_6": "Grade 6",
            "grade_7": "Grade 7",
            "grade_8": "Grade 8",
            "grade_9": "Grade 9",
            "grade_10": "Grade 10",
            "grade_11": "Grade 11",
            "grade_12": "Grade 12",
            "school": "School",
            "confirm_password": "Confirm Password",
            "welcome_back": "Welcome Back!",
            "total_points": "Total Points",
            "lessons_completed": "Lessons Completed",
            "streak_days": "Day Streak",
            "accuracy_rate": "Accuracy Rate",
            "available_subjects": "Available Subjects",
            "daily_challenge": "Daily Challenge",
            "math_quiz_challenge": "Complete 5 Math Problems",
            "earn_bonus_points": "Earn 50 bonus points!",
            "start_challenge": "Start Challenge",
            "teacher_dashboard": "Teacher Dashboard",
            "view_analytics": "View Analytics",
            "total_students": "Total Students",
            "active_students": "Active Students",
            "avg_performance": "Average Performance",
            "choose_subject": "Choose a Subject",
            "back": "← Back",
            "next_question": "Next Question",
            "finish_quiz": "Finish Quiz",
            "your_progress": "Your Progress",
            "achievements": "Achievements",
            "student_analytics": "Student Analytics",
            "performance_overview": "Performance Overview",
            "subject_distribution": "Subject Distribution",
            "student_details": "Student Details",
            "student_name": "Student Name",
            "avg_score": "Avg Score",
            "welcome_subtitle": "Empowering Rural Education Through Gamification"
        };
    }

    setLanguage(lang) {
        if (this.translations[lang]) {
            this.currentLanguage = lang;
            localStorage.setItem('language', lang);
            this.updateUI();
            this.updateLanguageButtons();
        }
    }

    updateLanguageButtons() {
        const enBtn = document.getElementById('lang-en');
        const hiBtn = document.getElementById('lang-hi');
        
        if (enBtn && hiBtn) {
            enBtn.classList.toggle('active', this.currentLanguage === 'en');
            hiBtn.classList.toggle('active', this.currentLanguage === 'hi');
        }
    }

    updateUI() {
        const elements = document.querySelectorAll('[data-i18n]');
        elements.forEach(element => {
            const key = element.getAttribute('data-i18n');
            const translation = this.translate(key);
            
            if (translation) {
                if (element.tagName === 'INPUT' && element.type === 'submit') {
                    element.value = translation;
                } else if (element.tagName === 'INPUT' && element.type === 'button') {
                    element.value = translation;
                } else {
                    element.textContent = translation;
                }
            }
        });

        // Update document title
        document.title = this.translate('app_name') + ' - Rural Education';
        
        // Update HTML lang attribute
        document.documentElement.lang = this.currentLanguage;
        
        // Update font family for Hindi
        if (this.currentLanguage === 'hi') {
            document.body.style.fontFamily = 'var(--font-family-hindi)';
        } else {
            document.body.style.fontFamily = 'var(--font-family-primary)';
        }
    }

    translate(key) {
        const keys = key.split('.');
        let translation = this.translations[this.currentLanguage];
        
        for (const k of keys) {
            if (translation && translation[k]) {
                translation = translation[k];
            } else {
                // Fallback to English
                translation = this.translations.en;
                for (const k2 of keys) {
                    if (translation && translation[k2]) {
                        translation = translation[k2];
                    } else {
                        return key; // Return key if no translation found
                    }
                }
                break;
            }
        }
        
        return translation;
    }

    getCurrentLanguage() {
        return this.currentLanguage;
    }
}

// Initialize i18n system
const i18n = new I18n();

// Language switcher event listeners
document.addEventListener('DOMContentLoaded', () => {
    const enBtn = document.getElementById('lang-en');
    const hiBtn = document.getElementById('lang-hi');
    
    if (enBtn) {
        enBtn.addEventListener('click', () => {
            i18n.setLanguage('en');
        });
    }
    
    if (hiBtn) {
        hiBtn.addEventListener('click', () => {
            i18n.setLanguage('hi');
        });
    }
});

// Export for use in other modules
window.i18n = i18n;
