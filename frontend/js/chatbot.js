/**
 * AI Chatbot for Smart Learning Platform
 * Provides educational assistance to students
 */

class ChatbotManager {
    constructor() {
        this.isOpen = false;
        this.conversationHistory = [];
        this.isTyping = false;
        
        // Educational knowledge base
        this.knowledgeBase = {
            math: {
                'algebra': 'Algebra is a branch of mathematics that uses symbols and letters to represent numbers and quantities in formulas and equations. It helps us solve problems with unknown values.',
                'fractions': 'Fractions represent parts of a whole. The top number (numerator) shows how many parts we have, and the bottom number (denominator) shows how many equal parts the whole is divided into.',
                'geometry': 'Geometry is the study of shapes, sizes, positions, and properties of space. It includes points, lines, angles, surfaces, and solids.',
                'trigonometry': 'Trigonometry studies relationships between angles and sides of triangles. It uses functions like sine, cosine, and tangent.',
                'calculus': 'Calculus is the mathematical study of continuous change. It has two main branches: differential calculus and integral calculus.'
            },
            science: {
                'photosynthesis': 'Photosynthesis is the process by which plants use sunlight, water, and carbon dioxide to create oxygen and energy in the form of sugar. The equation is: 6CO₂ + 6H₂O + light energy → C₆H₁₂O₆ + 6O₂',
                'gravity': 'Gravity is a force that attracts objects with mass toward each other. On Earth, it pulls objects toward the center of the planet.',
                'atoms': 'Atoms are the basic building blocks of matter. They consist of protons, neutrons, and electrons. Protons and neutrons are in the nucleus, while electrons orbit around it.',
                'cells': 'Cells are the basic structural and functional units of all living organisms. They can be prokaryotic (bacteria) or eukaryotic (plants, animals, fungi).',
                'ecosystem': 'An ecosystem is a community of living organisms interacting with their physical environment. It includes producers, consumers, and decomposers.'
            },
            study: {
                'tips': 'Here are some effective study tips:\n1. Create a study schedule\n2. Find a quiet place to study\n3. Take regular breaks\n4. Use active recall techniques\n5. Practice with past papers\n6. Join study groups\n7. Stay organized',
                'memory': 'To improve memory:\n1. Use mnemonic devices\n2. Create visual associations\n3. Practice spaced repetition\n4. Get enough sleep\n5. Exercise regularly\n6. Stay hydrated',
                'focus': 'To improve focus:\n1. Eliminate distractions\n2. Use the Pomodoro technique\n3. Set clear goals\n4. Take breaks\n5. Practice mindfulness\n6. Get enough sleep'
            }
        };
        
        this.setupEventListeners();
    }

    setupEventListeners() {
        // Close chatbot when clicking outside
        document.addEventListener('click', (e) => {
            if (this.isOpen && e.target.classList.contains('chatbot-modal')) {
                this.closeChatbot();
            }
        });

        // Handle Enter key in input
        const input = document.getElementById('chatbot-input');
        if (input) {
            input.addEventListener('keypress', (e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    this.sendMessage();
                }
            });
        }
    }

    openChatbot() {
        console.log('Opening chatbot...');
        const modal = document.getElementById('chatbot-modal');
        if (modal) {
            modal.classList.add('active');
            this.isOpen = true;
            
            // Focus on input
            setTimeout(() => {
                const input = document.getElementById('chatbot-input');
                if (input) {
                    input.focus();
                }
            }, 100);
            
            // Scroll to bottom
            this.scrollToBottom();
        }
    }

    closeChatbot() {
        console.log('Closing chatbot...');
        const modal = document.getElementById('chatbot-modal');
        if (modal) {
            modal.classList.remove('active');
            this.isOpen = false;
        }
    }

    askQuickQuestion(question) {
        const input = document.getElementById('chatbot-input');
        if (input) {
            input.value = question;
            this.sendMessage();
        }
    }

    sendMessage() {
        const input = document.getElementById('chatbot-input');
        if (!input) return;

        const message = input.value.trim();
        if (!message) return;

        // Clear input
        input.value = '';

        // Add user message to chat
        this.addMessage(message, 'user');

        // Process the message
        this.processMessage(message);
    }

    addMessage(content, sender) {
        const messagesContainer = document.getElementById('chatbot-messages');
        if (!messagesContainer) return;

        const messageDiv = document.createElement('div');
        messageDiv.className = `message ${sender}-message`;

        const contentDiv = document.createElement('div');
        contentDiv.className = 'message-content';
        contentDiv.innerHTML = this.formatMessage(content);

        messageDiv.appendChild(contentDiv);
        messagesContainer.appendChild(messageDiv);

        // Scroll to bottom
        this.scrollToBottom();

        // Store in conversation history
        this.conversationHistory.push({ content, sender, timestamp: new Date() });
    }

    formatMessage(content) {
        // Convert line breaks to HTML
        return content.replace(/\n/g, '<br>');
    }

    showTypingIndicator() {
        if (this.isTyping) return;
        
        this.isTyping = true;
        const messagesContainer = document.getElementById('chatbot-messages');
        if (!messagesContainer) return;

        const typingDiv = document.createElement('div');
        typingDiv.className = 'message bot-message typing-message';
        typingDiv.innerHTML = `
            <div class="message-content">
                <div class="typing-indicator">
                    <span>AI is thinking</span>
                    <div class="typing-dots">
                        <div class="typing-dot"></div>
                        <div class="typing-dot"></div>
                        <div class="typing-dot"></div>
                    </div>
                </div>
            </div>
        `;

        messagesContainer.appendChild(typingDiv);
        this.scrollToBottom();
    }

    removeTypingIndicator() {
        const typingMessage = document.querySelector('.typing-message');
        if (typingMessage) {
            typingMessage.remove();
        }
        this.isTyping = false;
    }

    processMessage(message) {
        this.showTypingIndicator();

        // Simulate AI processing delay
        setTimeout(() => {
            this.removeTypingIndicator();
            const response = this.generateResponse(message);
            this.addMessage(response, 'bot');
        }, 1000 + Math.random() * 2000); // 1-3 second delay
    }

    generateResponse(message) {
        const lowerMessage = message.toLowerCase();
        
        // Check for math topics
        if (this.containsKeywords(lowerMessage, ['algebra', 'equation', 'variable', 'x', 'y'])) {
            return this.getMathResponse(lowerMessage);
        }
        
        // Check for science topics
        if (this.containsKeywords(lowerMessage, ['photosynthesis', 'plant', 'cell', 'atom', 'gravity', 'ecosystem'])) {
            return this.getScienceResponse(lowerMessage);
        }
        
        // Check for study help
        if (this.containsKeywords(lowerMessage, ['study', 'learn', 'remember', 'focus', 'exam', 'test'])) {
            return this.getStudyResponse(lowerMessage);
        }
        
        // Check for greetings
        if (this.containsKeywords(lowerMessage, ['hello', 'hi', 'hey', 'good morning', 'good afternoon', 'good evening'])) {
            return this.getGreetingResponse();
        }
        
        // Check for thanks
        if (this.containsKeywords(lowerMessage, ['thank', 'thanks', 'appreciate'])) {
            return this.getThanksResponse();
        }
        
        // Default response
        return this.getDefaultResponse();
    }

    containsKeywords(text, keywords) {
        return keywords.some(keyword => text.includes(keyword));
    }

    getMathResponse(message) {
        const responses = [
            "I'd be happy to help you with math! What specific topic are you working on?",
            "Math can be challenging, but with practice, you'll get it! What problem are you trying to solve?",
            "Let's work through this math problem together. Can you tell me more details?",
            "Math is all about understanding patterns and relationships. What concept are you studying?"
        ];
        
        // Check for specific math topics
        for (const [topic, explanation] of Object.entries(this.knowledgeBase.math)) {
            if (message.includes(topic)) {
                return `${explanation}\n\nWould you like me to explain any specific part in more detail?`;
            }
        }
        
        return responses[Math.floor(Math.random() * responses.length)];
    }

    getScienceResponse(message) {
        const responses = [
            "Science is fascinating! What scientific concept are you curious about?",
            "I love helping with science questions! What topic are you studying?",
            "Science helps us understand the world around us. What would you like to know?",
            "Let's explore science together! What specific question do you have?"
        ];
        
        // Check for specific science topics
        for (const [topic, explanation] of Object.entries(this.knowledgeBase.science)) {
            if (message.includes(topic)) {
                return `${explanation}\n\nIs there anything specific about ${topic} you'd like me to clarify?`;
            }
        }
        
        return responses[Math.floor(Math.random() * responses.length)];
    }

    getStudyResponse(message) {
        const responses = [
            "Great question about studying! Here are some tips that might help:",
            "I'm here to help you study better! Let me share some effective strategies:",
            "Studying effectively is a skill that can be learned. Here's what I recommend:",
            "Let's work on improving your study habits! Here are some proven techniques:"
        ];
        
        if (message.includes('tip') || message.includes('advice')) {
            return `${responses[Math.floor(Math.random() * responses.length)]}\n\n${this.knowledgeBase.study.tips}`;
        }
        
        if (message.includes('memory') || message.includes('remember')) {
            return `${responses[Math.floor(Math.random() * responses.length)]}\n\n${this.knowledgeBase.study.memory}`;
        }
        
        if (message.includes('focus') || message.includes('concentrate')) {
            return `${responses[Math.floor(Math.random() * responses.length)]}\n\n${this.knowledgeBase.study.focus}`;
        }
        
        return responses[Math.floor(Math.random() * responses.length)];
    }

    getGreetingResponse() {
        const greetings = [
            "Hello! I'm your AI learning assistant. How can I help you with your studies today?",
            "Hi there! I'm here to help you learn and understand your subjects better. What would you like to know?",
            "Hey! Great to see you! I'm excited to help you with your learning journey. What can I assist you with?",
            "Hello! I'm your study buddy. Whether it's math, science, or study tips, I'm here to help!"
        ];
        
        return greetings[Math.floor(Math.random() * greetings.length)];
    }

    getThanksResponse() {
        const thanks = [
            "You're very welcome! I'm always here to help you learn. Feel free to ask me anything!",
            "My pleasure! I love helping students succeed. Don't hesitate to ask if you have more questions!",
            "You're welcome! That's what I'm here for. Keep up the great work with your studies!",
            "Happy to help! Remember, there's no such thing as a silly question. Keep asking and keep learning!"
        ];
        
        return thanks[Math.floor(Math.random() * thanks.length)];
    }

    getDefaultResponse() {
        const responses = [
            "That's an interesting question! I'm here to help with math, science, and study tips. Could you be more specific about what you'd like to know?",
            "I'd love to help you learn! I can assist with mathematics, science concepts, and study strategies. What subject are you working on?",
            "Great question! I specialize in helping with educational topics. Are you studying math, science, or looking for study advice?",
            "I'm here to support your learning! I can help explain math concepts, science topics, or share study tips. What would be most helpful for you right now?"
        ];
        
        return responses[Math.floor(Math.random() * responses.length)];
    }

    scrollToBottom() {
        const messagesContainer = document.getElementById('chatbot-messages');
        if (messagesContainer) {
            messagesContainer.scrollTop = messagesContainer.scrollHeight;
        }
    }

    // Method to clear chat history
    clearChat() {
        const messagesContainer = document.getElementById('chatbot-messages');
        if (messagesContainer) {
            // Keep only the initial bot message
            const initialMessage = messagesContainer.querySelector('.bot-message');
            messagesContainer.innerHTML = '';
            if (initialMessage) {
                messagesContainer.appendChild(initialMessage);
            }
        }
        this.conversationHistory = [];
    }

    // Method to get conversation history
    getConversationHistory() {
        return this.conversationHistory;
    }
}

// Initialize chatbot when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    try {
        window.chatbotManager = new ChatbotManager();
        console.log('Chatbot initialized successfully!');
    } catch (error) {
        console.error('Error initializing chatbot:', error);
    }
});
