-- Smart Learning Platform Database Schema
-- Smart India Hackathon 2025

-- Users table (Students and Teachers)
CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE NOT NULL,
    email TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL,
    role TEXT CHECK(role IN ('student', 'teacher')) NOT NULL,
    full_name TEXT NOT NULL,
    grade TEXT,
    school TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    last_login DATETIME,
    is_active BOOLEAN DEFAULT 1
);

-- Subjects table
CREATE TABLE IF NOT EXISTS subjects (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    description TEXT,
    icon TEXT,
    color TEXT DEFAULT '#4CAF50',
    is_active BOOLEAN DEFAULT 1,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Lessons table
CREATE TABLE IF NOT EXISTS lessons (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    subject_id INTEGER,
    title TEXT NOT NULL,
    content TEXT,
    lesson_type TEXT CHECK(lesson_type IN ('quiz', 'exercise', 'lesson', 'interactive')) NOT NULL,
    difficulty_level INTEGER DEFAULT 1 CHECK(difficulty_level BETWEEN 1 AND 5),
    points INTEGER DEFAULT 10,
    estimated_time INTEGER DEFAULT 300, -- in seconds
    prerequisites TEXT, -- JSON array of prerequisite lesson IDs
    is_active BOOLEAN DEFAULT 1,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (subject_id) REFERENCES subjects (id) ON DELETE CASCADE
);

-- Questions table
CREATE TABLE IF NOT EXISTS questions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    lesson_id INTEGER,
    question_text TEXT NOT NULL,
    question_type TEXT DEFAULT 'multiple_choice' CHECK(question_type IN ('multiple_choice', 'true_false', 'fill_blank', 'drag_drop')),
    options TEXT NOT NULL, -- JSON array of options
    correct_answer INTEGER NOT NULL, -- Index of correct option or answer
    explanation TEXT,
    points INTEGER DEFAULT 5,
    difficulty INTEGER DEFAULT 1 CHECK(difficulty BETWEEN 1 AND 3),
    image_url TEXT,
    audio_url TEXT,
    is_active BOOLEAN DEFAULT 1,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (lesson_id) REFERENCES lessons (id) ON DELETE CASCADE
);

-- User progress table
CREATE TABLE IF NOT EXISTS user_progress (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER,
    lesson_id INTEGER,
    score INTEGER DEFAULT 0 CHECK(score BETWEEN 0 AND 100),
    time_spent INTEGER DEFAULT 0, -- in seconds
    attempts INTEGER DEFAULT 1,
    completed_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    started_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE,
    FOREIGN KEY (lesson_id) REFERENCES lessons (id) ON DELETE CASCADE,
    UNIQUE(user_id, lesson_id) -- One progress record per user per lesson
);

-- User achievements table
CREATE TABLE IF NOT EXISTS user_achievements (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER,
    achievement_type TEXT NOT NULL,
    achievement_name TEXT NOT NULL,
    achievement_description TEXT,
    points INTEGER DEFAULT 0,
    badge_icon TEXT,
    earned_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
);

-- User badges table
CREATE TABLE IF NOT EXISTS user_badges (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER,
    badge_name TEXT NOT NULL,
    badge_icon TEXT NOT NULL,
    badge_description TEXT,
    earned_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
);

-- Daily challenges table
CREATE TABLE IF NOT EXISTS daily_challenges (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    challenge_name TEXT NOT NULL,
    challenge_description TEXT,
    challenge_type TEXT NOT NULL,
    target_value INTEGER NOT NULL,
    points_reward INTEGER DEFAULT 50,
    is_active BOOLEAN DEFAULT 1,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- User challenge progress table
CREATE TABLE IF NOT EXISTS user_challenge_progress (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER,
    challenge_id INTEGER,
    progress_value INTEGER DEFAULT 0,
    completed BOOLEAN DEFAULT 0,
    completed_at DATETIME,
    date DATE DEFAULT CURRENT_DATE,
    FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE,
    FOREIGN KEY (challenge_id) REFERENCES daily_challenges (id) ON DELETE CASCADE,
    UNIQUE(user_id, challenge_id, date) -- One progress record per user per challenge per day
);

-- User sessions table (for tracking activity)
CREATE TABLE IF NOT EXISTS user_sessions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER,
    session_start DATETIME DEFAULT CURRENT_TIMESTAMP,
    session_end DATETIME,
    total_time INTEGER DEFAULT 0, -- in seconds
    lessons_completed INTEGER DEFAULT 0,
    quizzes_taken INTEGER DEFAULT 0,
    points_earned INTEGER DEFAULT 0,
    FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
);

-- Feedback table
CREATE TABLE IF NOT EXISTS feedback (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER,
    lesson_id INTEGER,
    rating INTEGER CHECK(rating BETWEEN 1 AND 5),
    comment TEXT,
    feedback_type TEXT DEFAULT 'lesson' CHECK(feedback_type IN ('lesson', 'quiz', 'platform')),
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE,
    FOREIGN KEY (lesson_id) REFERENCES lessons (id) ON DELETE CASCADE
);

-- Insert default subjects
INSERT OR IGNORE INTO subjects (id, name, description, icon, color) VALUES 
    (1, 'Mathematics', 'Interactive math problems and quizzes covering arithmetic, algebra, geometry, and more', '🔢', '#4CAF50'),
    (2, 'Science', 'Science experiments and concept quizzes covering physics, chemistry, biology, and earth science', '🔬', '#2196F3');

-- Insert sample lessons
INSERT OR IGNORE INTO lessons (id, subject_id, title, content, lesson_type, difficulty_level, points, estimated_time) VALUES 
    (1, 1, 'Basic Arithmetic', 'Learn addition, subtraction, multiplication, and division with interactive exercises', 'lesson', 1, 20, 600),
    (2, 1, 'Algebra Basics', 'Introduction to variables, equations, and solving for unknowns', 'lesson', 2, 30, 900),
    (3, 1, 'Geometry Fundamentals', 'Understanding shapes, angles, and basic geometric concepts', 'lesson', 2, 25, 750),
    (4, 2, 'Photosynthesis', 'How plants make their food using sunlight, water, and carbon dioxide', 'lesson', 1, 25, 600),
    (5, 2, 'Chemical Reactions', 'Understanding chemical changes and the law of conservation of mass', 'lesson', 2, 35, 900),
    (6, 2, 'Solar System', 'Exploring planets, stars, and our place in the universe', 'lesson', 1, 30, 750);

-- Insert sample questions for Basic Arithmetic
INSERT OR IGNORE INTO questions (lesson_id, question_text, options, correct_answer, explanation, points) VALUES 
    (1, 'What is 15 + 27?', '["35", "42", "38", "45"]', 1, '15 + 27 = 42. Add the ones place: 5 + 7 = 12. Write 2, carry 1. Add the tens place: 1 + 2 + 1 = 4.', 5),
    (1, 'What is 8 × 7?', '["56", "54", "58", "52"]', 0, '8 × 7 = 56. You can think of this as 8 groups of 7, or 7 groups of 8.', 5),
    (1, 'What is 84 ÷ 12?', '["6", "7", "8", "9"]', 1, '84 ÷ 12 = 7. 12 × 7 = 84, so 84 ÷ 12 = 7.', 5),
    (1, 'What is 156 - 89?', '["67", "65", "68", "66"]', 0, '156 - 89 = 67. Subtract: 6 - 9 requires borrowing, so 16 - 9 = 7, then 4 - 8 = 6.', 5),
    (1, 'What is 25% of 80?', '["20", "25", "30", "35"]', 0, '25% of 80 = 0.25 × 80 = 20. 25% means 25/100 or 1/4.', 5);

-- Insert sample questions for Photosynthesis
INSERT OR IGNORE INTO questions (lesson_id, question_text, options, correct_answer, explanation, points) VALUES 
    (4, 'What gas do plants absorb from the atmosphere during photosynthesis?', '["Oxygen", "Carbon Dioxide", "Nitrogen", "Hydrogen"]', 1, 'Plants absorb CO2 (carbon dioxide) from the atmosphere for photosynthesis.', 5),
    (4, 'What do plants produce during photosynthesis?', '["Water", "Glucose", "Carbon Dioxide", "Soil"]', 1, 'Plants produce glucose (sugar) as food during photosynthesis.', 5),
    (4, 'What is the main source of energy for photosynthesis?', '["Water", "Soil", "Sunlight", "Air"]', 2, 'Sunlight provides the energy needed for photosynthesis to occur.', 5),
    (4, 'Which part of the plant is primarily responsible for photosynthesis?', '["Roots", "Stem", "Leaves", "Flowers"]', 2, 'Leaves contain chlorophyll and are the main site of photosynthesis.', 5),
    (4, 'What is the chemical equation for photosynthesis?', '["CO2 + H2O + light → C6H12O6 + O2", "C6H12O6 + O2 → CO2 + H2O + energy", "H2O → H2 + O2", "CO2 → C + O2"]', 0, 'The correct equation is: CO2 + H2O + light energy → C6H12O6 + O2', 5);

-- Insert sample daily challenges
INSERT OR IGNORE INTO daily_challenges (id, challenge_name, challenge_description, challenge_type, target_value, points_reward) VALUES 
    (1, 'Math Master', 'Complete 5 math problems correctly', 'math_questions', 5, 50),
    (2, 'Science Explorer', 'Complete 3 science lessons', 'science_lessons', 3, 75),
    (3, 'Perfect Score', 'Get 100% on any quiz', 'perfect_quiz', 1, 100),
    (4, 'Daily Learner', 'Spend 30 minutes learning', 'study_time', 1800, 60),
    (5, 'Streak Builder', 'Complete lessons for 3 consecutive days', 'streak', 3, 80);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_users_username ON users(username);
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_users_role ON users(role);
CREATE INDEX IF NOT EXISTS idx_lessons_subject ON lessons(subject_id);
CREATE INDEX IF NOT EXISTS idx_questions_lesson ON questions(lesson_id);
CREATE INDEX IF NOT EXISTS idx_progress_user ON user_progress(user_id);
CREATE INDEX IF NOT EXISTS idx_progress_lesson ON user_progress(lesson_id);
CREATE INDEX IF NOT EXISTS idx_achievements_user ON user_achievements(user_id);
CREATE INDEX IF NOT EXISTS idx_badges_user ON user_badges(user_id);
CREATE INDEX IF NOT EXISTS idx_sessions_user ON user_sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_feedback_user ON feedback(user_id);

-- Create triggers for updating timestamps
CREATE TRIGGER IF NOT EXISTS update_lessons_timestamp 
    AFTER UPDATE ON lessons
    BEGIN
        UPDATE lessons SET updated_at = CURRENT_TIMESTAMP WHERE id = NEW.id;
    END;

-- Create view for user statistics
CREATE VIEW IF NOT EXISTS user_stats AS
SELECT 
    u.id,
    u.username,
    u.full_name,
    u.role,
    u.grade,
    u.school,
    COUNT(DISTINCT up.lesson_id) as lessons_completed,
    AVG(up.score) as avg_score,
    SUM(up.score) as total_points,
    COUNT(DISTINCT ua.id) as achievements_count,
    COUNT(DISTINCT ub.id) as badges_count,
    MAX(up.completed_at) as last_activity
FROM users u
LEFT JOIN user_progress up ON u.id = up.user_id
LEFT JOIN user_achievements ua ON u.id = ua.user_id
LEFT JOIN user_badges ub ON u.id = ub.user_id
GROUP BY u.id, u.username, u.full_name, u.role, u.grade, u.school;

-- Create view for lesson statistics
CREATE VIEW IF NOT EXISTS lesson_stats AS
SELECT 
    l.id,
    l.title,
    l.subject_id,
    s.name as subject_name,
    l.lesson_type,
    l.difficulty_level,
    l.points,
    COUNT(DISTINCT up.user_id) as attempts,
    AVG(up.score) as avg_score,
    COUNT(DISTINCT CASE WHEN up.score >= 80 THEN up.user_id END) as high_performers
FROM lessons l
JOIN subjects s ON l.subject_id = s.id
LEFT JOIN user_progress up ON l.id = up.lesson_id
GROUP BY l.id, l.title, l.subject_id, s.name, l.lesson_type, l.difficulty_level, l.points;
