// Debug script for lesson functionality
console.log('🔧 Lesson Debug Script Loaded');

// Test lesson data
const testLessons = [
    {
        id: 1,
        title: "Basic Arithmetic",
        content: "Learn addition, subtraction, multiplication, and division",
        lesson_type: "lesson",
        difficulty_level: 1,
        points: 20,
        subject_id: 1
    },
    {
        id: 2,
        title: "Algebra Basics",
        content: "Introduction to variables and equations",
        lesson_type: "lesson", 
        difficulty_level: 2,
        points: 30,
        subject_id: 1
    }
];

// Test function to simulate lesson start
function testStartLesson(lessonId) {
    console.log('🧪 Testing startLesson with ID:', lessonId);
    
    const lesson = testLessons.find(l => l.id === lessonId);
    if (!lesson) {
        console.error('❌ Lesson not found');
        return;
    }
    
    console.log('✅ Found lesson:', lesson);
    
    // Test the showInteractiveLesson function
    if (window.app && window.app.showInteractiveLesson) {
        console.log('✅ Calling showInteractiveLesson');
        window.app.showInteractiveLesson(lesson);
    } else {
        console.error('❌ app.showInteractiveLesson not available');
    }
}

// Test function to check if elements exist
function testElements() {
    console.log('🔍 Testing element existence:');
    
    const elements = [
        'lesson-screen',
        'lessons-grid', 
        'subjects-grid',
        'dashboard-screen',
        'auth-screen'
    ];
    
    elements.forEach(id => {
        const element = document.getElementById(id);
        console.log(`${element ? '✅' : '❌'} ${id}:`, element ? 'exists' : 'missing');
    });
}

// Test function to check app state
function testAppState() {
    console.log('🔍 Testing app state:');
    
    if (window.app) {
        console.log('✅ window.app exists');
        console.log('📊 Current lessons:', window.app.lessons);
        console.log('📊 Current subject:', window.app.currentSubject);
        console.log('📊 Current lesson:', window.app.currentLesson);
    } else {
        console.error('❌ window.app not available');
    }
    
    if (window.authManager) {
        console.log('✅ window.authManager exists');
        console.log('👤 Current user:', window.authManager.getCurrentUser());
    } else {
        console.error('❌ window.authManager not available');
    }
}

// Test function to simulate lesson button click
function testLessonButtonClick() {
    console.log('🔍 Testing lesson button clicks:');
    
    const buttons = document.querySelectorAll('.start-lesson');
    console.log(`Found ${buttons.length} lesson buttons`);
    
    buttons.forEach((btn, index) => {
        console.log(`Button ${index + 1}:`, {
            lessonId: btn.dataset.lessonId,
            text: btn.textContent,
            visible: btn.offsetParent !== null
        });
    });
}

// Auto-run tests when page loads
document.addEventListener('DOMContentLoaded', () => {
    console.log('🚀 Page loaded, running debug tests...');
    
    setTimeout(() => {
        testElements();
        testAppState();
        testLessonButtonClick();
    }, 2000);
});

// Export test functions to global scope
window.testStartLesson = testStartLesson;
window.testElements = testElements;
window.testAppState = testAppState;
window.testLessonButtonClick = testLessonButtonClick;

console.log('🔧 Debug functions available: testStartLesson(1), testElements(), testAppState(), testLessonButtonClick()');
