# 🎓 Smart Learning Platform for Rural Schools

A gamified learning platform designed specifically for rural schools (grades 6-12) participating in Smart India Hackathon 2025. This Progressive Web App (PWA) provides offline-first education with AI-powered assistance.

## 🌟 Features

### 📚 **Educational Content**
- **STEM Subjects**: Mathematics and Science modules
- **Grade-wise Content**: Tailored for grades 6-12
- **Interactive Lessons**: Engaging quizzes and exercises
- **Multilingual Support**: English and Hindi

### 🤖 **AI-Powered Assistance**
- **Smart Chatbot**: 24/7 AI assistant for student doubts
- **Educational Knowledge Base**: Math, Science, and study tips
- **Quick Question Buttons**: Instant help for common topics
- **Contextual Responses**: Intelligent answers based on subject

### 🎮 **Gamification**
- **Points System**: Earn points for completing lessons
- **Badges & Achievements**: Unlock rewards for progress
- **Streak Tracking**: Daily learning streaks
- **Progress Analytics**: Visual progress tracking

### 👨‍🏫 **Teacher Dashboard**
- **Student Analytics**: Performance tracking and insights
- **Class Overview**: Subject-wise participation
- **Progress Monitoring**: Individual student progress
- **Interactive Charts**: Visual data representation

### 📱 **Progressive Web App**
- **Offline-First**: Works without internet connection
- **Mobile-Friendly**: Responsive design for all devices
- **Installable**: Can be installed like a native app
- **Fast Loading**: Optimized for low-bandwidth areas

## 🚀 Quick Start

### Prerequisites
- Node.js (v14 or higher)
- npm or yarn

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/yourusername/smart-learning-platform.git
   cd smart-learning-platform
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start the server**
   ```bash
   node server.js
   ```

4. **Open in browser**
   ```
   http://localhost:3000
   ```

### Alternative: Use provided scripts
- **Windows**: Run `start.bat`
- **Linux/Mac**: Run `start.sh`

## 🏗️ Tech Stack

### Frontend
- **HTML5** - Semantic markup
- **CSS3** - Modern styling with custom properties
- **Vanilla JavaScript** - No frameworks for better performance
- **Progressive Web App** - Offline capabilities

### Backend
- **Node.js** - JavaScript runtime
- **Express.js** - Web framework
- **SQLite** - Lightweight database

### Libraries & Tools
- **Chart.js** - Analytics visualization
- **Service Worker** - Offline functionality
- **i18n** - Internationalization

## 📁 Project Structure

```
smart-learning-platform/
├── frontend/                 # Frontend files
│   ├── css/                 # Stylesheets
│   ├── js/                  # JavaScript modules
│   └── index.html           # Main HTML file
├── i18n/                    # Translation files
├── pwa/                     # PWA manifest and service worker
├── assets/                  # Icons and images
├── db/                      # Database schema
├── server.js                # Main server file
├── package.json             # Dependencies
└── README.md               # This file
```

## 🎯 Target Audience

- **Rural Students**: Grades 6-12 in remote areas
- **Teachers**: Educators in rural schools
- **Schools**: Educational institutions with limited resources

## 🌐 Deployment Options

### Heroku
```bash
git push heroku main
```

### Railway
```bash
railway deploy
```

### Vercel
```bash
vercel --prod
```

### Docker
```bash
docker-compose up -d
```

## 🔧 Configuration

1. **Environment Variables**: Copy `config.example.js` to `config.js`
2. **Database**: SQLite database auto-creates on first run
3. **Port**: Default port 3000 (configurable)

## 📱 PWA Features

- **Offline Support**: Works without internet
- **App Installation**: Install on mobile devices
- **Push Notifications**: Learning reminders
- **Background Sync**: Sync when online

## 🤖 AI Chatbot

The AI assistant helps students with:
- **Math Problems**: Algebra, geometry, arithmetic
- **Science Concepts**: Physics, chemistry, biology
- **Study Tips**: Learning strategies and techniques
- **General Questions**: Educational guidance

## 🎮 Gamification System

- **Points**: Earn 10-50 points per activity
- **Badges**: Unlock achievement badges
- **Streaks**: Daily learning streaks
- **Levels**: Progress through learning levels

## 📊 Analytics Dashboard

Teachers can view:
- **Student Performance**: Individual progress
- **Class Analytics**: Overall class performance
- **Subject Distribution**: Topic-wise analysis
- **Engagement Metrics**: Participation rates

## 🌍 Internationalization

- **English**: Primary language
- **Hindi**: Regional language support
- **Easy Extension**: Add more languages easily

## 🛠️ Development

### Running in Development Mode
```bash
npm run dev
```

### Building for Production
```bash
npm run build
```

### Testing
```bash
npm test
```

## 📄 License

This project is developed for Smart India Hackathon 2025.

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Create a Pull Request

## 📞 Support

For support and questions:
- **Email**: your-email@example.com
- **GitHub Issues**: Create an issue in this repository

## 🏆 Hackathon Information

- **Event**: Smart India Hackathon 2025
- **Theme**: Rural Education Technology
- **Category**: Software Development
- **Team**: [Your Team Name]

## 📈 Future Enhancements

- [ ] Voice-based learning
- [ ] AR/VR integration
- [ ] Advanced analytics
- [ ] Parent dashboard
- [ ] Offline video content
- [ ] Multi-language expansion

---

**Made with ❤️ for Rural Education in India**