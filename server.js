const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;
const JWT_SECRET = 'smart_india_hackathon_2025_secret_key';

// Middleware
app.use(cors());
app.use(express.json());

// Serve static files from frontend directory
app.use(express.static('frontend', {
    maxAge: '1d',
    etag: false
}));

// Serve i18n files
app.use('/i18n', express.static('i18n'));

// Serve PWA files
app.use('/pwa', express.static('pwa'));

// Serve assets
app.use('/assets', express.static('assets'));

// Database setup
const db = new sqlite3.Database('./db/learning_platform.db');

// Initialize database tables
db.serialize(() => {
  // Users table (Students and Teachers)
  db.run(`CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE NOT NULL,
    email TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL,
    role TEXT CHECK(role IN ('student', 'teacher')) NOT NULL,
    full_name TEXT NOT NULL,
    grade TEXT,
    school TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )`);

  // Subjects table
  db.run(`CREATE TABLE IF NOT EXISTS subjects (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    description TEXT,
    icon TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )`);

  // Lessons table
  db.run(`CREATE TABLE IF NOT EXISTS lessons (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    subject_id INTEGER,
    title TEXT NOT NULL,
    content TEXT,
    lesson_type TEXT CHECK(lesson_type IN ('quiz', 'exercise', 'lesson')) NOT NULL,
    difficulty_level INTEGER DEFAULT 1,
    points INTEGER DEFAULT 10,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (subject_id) REFERENCES subjects (id)
  )`);

  // Questions table
  db.run(`CREATE TABLE IF NOT EXISTS questions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    lesson_id INTEGER,
    question_text TEXT NOT NULL,
    options TEXT NOT NULL, -- JSON array of options
    correct_answer INTEGER NOT NULL, -- Index of correct option
    explanation TEXT,
    points INTEGER DEFAULT 5,
    FOREIGN KEY (lesson_id) REFERENCES lessons (id)
  )`);

  // User progress table
  db.run(`CREATE TABLE IF NOT EXISTS user_progress (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER,
    lesson_id INTEGER,
    score INTEGER DEFAULT 0,
    completed_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    time_spent INTEGER DEFAULT 0, -- in seconds
    FOREIGN KEY (user_id) REFERENCES users (id),
    FOREIGN KEY (lesson_id) REFERENCES lessons (id)
  )`);

  // User achievements table
  db.run(`CREATE TABLE IF NOT EXISTS user_achievements (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER,
    achievement_type TEXT NOT NULL,
    achievement_name TEXT NOT NULL,
    points INTEGER DEFAULT 0,
    earned_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users (id)
  )`);

  // Insert default subjects
  db.run(`INSERT OR IGNORE INTO subjects (id, name, description, icon) VALUES 
    (1, 'Mathematics', 'Interactive math problems and quizzes', '🔢'),
    (2, 'Science', 'Science experiments and concept quizzes', '🔬')`);

  // Insert sample lessons
  db.run(`INSERT OR IGNORE INTO lessons (id, subject_id, title, content, lesson_type, difficulty_level, points) VALUES 
    (1, 1, 'Basic Arithmetic', 'Learn addition, subtraction, multiplication, and division', 'lesson', 1, 20),
    (2, 1, 'Algebra Basics', 'Introduction to variables and equations', 'lesson', 2, 30),
    (3, 2, 'Photosynthesis', 'How plants make their food', 'lesson', 1, 25),
    (4, 2, 'Chemical Reactions', 'Understanding chemical changes', 'lesson', 2, 35)`);

  // Insert sample questions
  db.run(`INSERT OR IGNORE INTO questions (lesson_id, question_text, options, correct_answer, explanation, points) VALUES 
    (1, 'What is 15 + 27?', '["35", "42", "38", "45"]', 1, '15 + 27 = 42', 5),
    (1, 'What is 8 × 7?', '["56", "54", "58", "52"]', 0, '8 × 7 = 56', 5),
    (3, 'What gas do plants absorb from the atmosphere?', '["Oxygen", "Carbon Dioxide", "Nitrogen", "Hydrogen"]', 1, 'Plants absorb CO2 for photosynthesis', 5),
    (3, 'What do plants produce during photosynthesis?', '["Water", "Glucose", "Carbon Dioxide", "Soil"]', 1, 'Plants produce glucose (sugar) as food', 5)`);
});

// Authentication middleware
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'Access token required' });
  }

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({ error: 'Invalid token' });
    }
    req.user = user;
    next();
  });
};

// Routes

// Authentication routes
app.post('/api/auth/register', async (req, res) => {
  try {
    const { username, email, password, role, full_name, grade, school } = req.body;
    
    if (!username || !email || !password || !role || !full_name) {
      return res.status(400).json({ error: 'All required fields must be provided' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    
    db.run(
      'INSERT INTO users (username, email, password, role, full_name, grade, school) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [username, email, hashedPassword, role, full_name, grade, school],
      function(err) {
        if (err) {
          if (err.message.includes('UNIQUE constraint failed')) {
            return res.status(400).json({ error: 'Username or email already exists' });
          }
          return res.status(500).json({ error: 'Database error' });
        }
        
        const token = jwt.sign(
          { id: this.lastID, username, role },
          JWT_SECRET,
          { expiresIn: '24h' }
        );
        
        res.json({
          message: 'User registered successfully',
          token,
          user: { id: this.lastID, username, email, role, full_name, grade, school }
        });
      }
    );
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

app.post('/api/auth/login', (req, res) => {
  const { username, password } = req.body;
  
  if (!username || !password) {
    return res.status(400).json({ error: 'Username and password required' });
  }

  db.get(
    'SELECT * FROM users WHERE username = ? OR email = ?',
    [username, username],
    async (err, user) => {
      if (err) {
        return res.status(500).json({ error: 'Database error' });
      }
      
      if (!user) {
        return res.status(401).json({ error: 'Invalid credentials' });
      }
      
      const validPassword = await bcrypt.compare(password, user.password);
      if (!validPassword) {
        return res.status(401).json({ error: 'Invalid credentials' });
      }
      
      const token = jwt.sign(
        { id: user.id, username: user.username, role: user.role },
        JWT_SECRET,
        { expiresIn: '24h' }
      );
      
      res.json({
        message: 'Login successful',
        token,
        user: {
          id: user.id,
          username: user.username,
          email: user.email,
          role: user.role,
          full_name: user.full_name,
          grade: user.grade,
          school: user.school
        }
      });
    }
  );
});

// Subjects routes
app.get('/api/subjects', (req, res) => {
  db.all('SELECT * FROM subjects ORDER BY id', (err, rows) => {
    if (err) {
      return res.status(500).json({ error: 'Database error' });
    }
    res.json(rows);
  });
});

// Lessons routes
app.get('/api/lessons/:subjectId', (req, res) => {
  const subjectId = req.params.subjectId;
  db.all(
    'SELECT * FROM lessons WHERE subject_id = ? ORDER BY difficulty_level, id',
    [subjectId],
    (err, rows) => {
      if (err) {
        return res.status(500).json({ error: 'Database error' });
      }
      res.json(rows);
    }
  );
});

// Questions routes
app.get('/api/questions/:lessonId', (req, res) => {
  const lessonId = req.params.lessonId;
  db.all(
    'SELECT * FROM questions WHERE lesson_id = ? ORDER BY id',
    [lessonId],
    (err, rows) => {
      if (err) {
        return res.status(500).json({ error: 'Database error' });
      }
      res.json(rows);
    }
  );
});

// Progress routes
app.post('/api/progress', authenticateToken, (req, res) => {
  const { lesson_id, score, time_spent } = req.body;
  const user_id = req.user.id;
  
  db.run(
    'INSERT INTO user_progress (user_id, lesson_id, score, time_spent) VALUES (?, ?, ?, ?)',
    [user_id, lesson_id, score, time_spent],
    function(err) {
      if (err) {
        return res.status(500).json({ error: 'Database error' });
      }
      res.json({ message: 'Progress saved successfully', id: this.lastID });
    }
  );
});

app.get('/api/progress/:userId', authenticateToken, (req, res) => {
  const userId = req.params.userId;
  
  // Check if user is requesting their own progress or if requester is a teacher
  if (req.user.id != userId && req.user.role !== 'teacher') {
    return res.status(403).json({ error: 'Access denied' });
  }
  
  db.all(
    `SELECT up.*, l.title as lesson_title, s.name as subject_name 
     FROM user_progress up 
     JOIN lessons l ON up.lesson_id = l.id 
     JOIN subjects s ON l.subject_id = s.id 
     WHERE up.user_id = ? 
     ORDER BY up.completed_at DESC`,
    [userId],
    (err, rows) => {
      if (err) {
        return res.status(500).json({ error: 'Database error' });
      }
      res.json(rows);
    }
  );
});

// Analytics routes (Teacher only)
app.get('/api/analytics/students', authenticateToken, (req, res) => {
  if (req.user.role !== 'teacher') {
    return res.status(403).json({ error: 'Access denied' });
  }
  
  db.all(
    `SELECT u.id, u.username, u.full_name, u.grade, u.school,
            COUNT(up.id) as total_lessons,
            AVG(up.score) as avg_score,
            SUM(up.points) as total_points
     FROM users u
     LEFT JOIN user_progress up ON u.id = up.user_id
     WHERE u.role = 'student'
     GROUP BY u.id
     ORDER BY total_points DESC`,
    (err, rows) => {
      if (err) {
        return res.status(500).json({ error: 'Database error' });
      }
      res.json(rows);
    }
  );
});

// Serve the main application
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'frontend', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`🚀 Gamified Learning Platform running on port ${PORT}`);
  console.log(`📚 Ready to educate rural students!`);
});
