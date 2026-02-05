// DOM Elements
const chatbotContainer = document.getElementById('chatbotContainer');
const chatbotToggle = document.getElementById('chatbotToggle');
const closeBtn = document.getElementById('closeBtn');
const chatMessages = document.getElementById('chatMessages');
const userInput = document.getElementById('userInput');
const sendBtn = document.getElementById('sendBtn');
const quickButtons = document.querySelectorAll('.quick-btn');

// State variables
let isChatOpen = false;

// Initialize chatbot
function initChatbot() {
    // Load any saved messages from localStorage
    loadChatHistory();
    
    // Set up event listeners
    chatbotToggle.addEventListener('click', toggleChat);
    closeBtn.addEventListener('click', closeChat);
    sendBtn.addEventListener('click', sendMessage);
    userInput.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            sendMessage();
        }
    });
    
    // Quick question buttons
    quickButtons.forEach(button => {
        button.addEventListener('click', function() {
            const question = this.getAttribute('data-question');
            userInput.value = question;
            sendMessage();
        });
    });
    
    // Auto-open on page load after a delay (optional)
    setTimeout(() => {
        if (!isChatOpen) {
            chatbotContainer.classList.add('active');
            isChatOpen = true;
        }
    }, 2000);
}

// Toggle chat window
function toggleChat() {
    if (isChatOpen) {
        closeChat();
    } else {
        openChat();
    }
}

// Open chat window
function openChat() {
    chatbotContainer.classList.add('active');
    isChatOpen = true;
    setTimeout(() => {
        userInput.focus();
    }, 300);
}

// Close chat window
function closeChat() {
    chatbotContainer.classList.remove('active');
    isChatOpen = false;
}

// Send a message
function sendMessage() {
    const message = userInput.value.trim();
    
    if (message === '') return;
    
    // Add user message to chat
    addMessage(message, 'user');
    
    // Clear input
    userInput.value = '';
    
    // Show typing indicator
    showTypingIndicator();
    
    // Get response after a short delay (simulate thinking)
    setTimeout(() => {
        // Remove typing indicator
        removeTypingIndicator();
        
        // Get bot response
        const botResponse = getResponse(message);
        
        // Add bot response to chat
        addMessage(botResponse, 'bot');
        
        // Save to chat history
        saveChatHistory();
    }, 1000 + Math.random() * 1000); // Random delay between 1-2 seconds
}

// Add a message to the chat
function addMessage(text, sender) {
    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${sender}-message`;
    
    const now = new Date();
    const timeString = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    
    // Format text with basic HTML if needed
    let formattedText = text;
    if (sender === 'bot') {
        formattedText = formatBotResponse(text);
    }
    
    messageDiv.innerHTML = `
        <div class="message-content">${formattedText}</div>
        <div class="message-time">${timeString}</div>
    `;
    
    chatMessages.appendChild(messageDiv);
    
    // Scroll to bottom
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

// Format bot response with proper HTML
function formatBotResponse(text) {
    // Convert line breaks to <br>
    let formatted = text.replace(/\n/g, '<br>');
    
    // Convert markdown-style **bold** to <strong>
    formatted = formatted.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
    
    // Convert markdown-style *italic* to <em>
    formatted = formatted.replace(/\*(.*?)\*/g, '<em>$1</em>');
    
    // Convert markdown-style lists
    if (formatted.includes('- ') || formatted.includes('1. ')) {
        const lines = formatted.split('<br>');
        let inList = false;
        let listHtml = '';
        
        for (let line of lines) {
            if (line.startsWith('- ') || line.match(/^\d+\. /)) {
                if (!inList) {
                    listHtml += '<ul>';
                    inList = true;
                }
                listHtml += `<li>${line.replace(/^- |^\d+\. /, '')}</li>`;
            } else {
                if (inList) {
                    listHtml += '</ul>';
                    inList = false;
                }
                listHtml += line + '<br>';
            }
        }
        
        if (inList) {
            listHtml += '</ul>';
        }
        
        formatted = listHtml;
    }
    
    return formatted;
}

// Show typing indicator
function showTypingIndicator() {
    const typingDiv = document.createElement('div');
    typingDiv.className = 'typing-indicator';
    typingDiv.id = 'typingIndicator';
    typingDiv.innerHTML = `
        <div class="typing-dot"></div>
        <div class="typing-dot"></div>
        <div class="typing-dot"></div>
    `;
    
    chatMessages.appendChild(typingDiv);
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

// Remove typing indicator
function removeTypingIndicator() {
    const typingIndicator = document.getElementById('typingIndicator');
    if (typingIndicator) {
        typingIndicator.remove();
    }
}

// Save chat history to localStorage
function saveChatHistory() {
    const messages = chatMessages.innerHTML;
    localStorage.setItem('hevaChatHistory', messages);
    localStorage.setItem('hevaChatTimestamp', new Date().getTime());
}

// Load chat history from localStorage
function loadChatHistory() {
    const savedMessages = localStorage.getItem('hevaChatHistory');
    const timestamp = localStorage.getItem('hevaChatTimestamp');
    
    // Clear existing messages except the welcome message
    const welcomeMessage = chatMessages.querySelector('.bot-message');
    chatMessages.innerHTML = '';
    
    if (welcomeMessage) {
        chatMessages.appendChild(welcomeMessage);
    }
    
    // Load saved messages if they're from today
    if (savedMessages && timestamp) {
        const now = new Date().getTime();
        const oneDay = 24 * 60 * 60 * 1000;
        
        if (now - timestamp < oneDay) {
            // Parse saved messages and add them (skip the first welcome if duplicated)
            const tempDiv = document.createElement('div');
            tempDiv.innerHTML = savedMessages;
            
            const savedMessageDivs = tempDiv.querySelectorAll('.message');
            savedMessageDivs.forEach((div, index) => {
                // Skip the first message if it's a welcome message (to avoid duplicates)
                if (index > 0 || !div.classList.contains('bot-message')) {
                    chatMessages.appendChild(div.cloneNode(true));
                }
            });
        }
    }
    
    // Scroll to bottom
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

// Clear chat history (optional function, not called by default)
function clearChatHistory() {
    localStorage.removeItem('hevaChatHistory');
    localStorage.removeItem('hevaChatTimestamp');
    
    // Clear chat window except welcome message
    const welcomeMessage = chatMessages.querySelector('.bot-message');
    chatMessages.innerHTML = '';
    
    if (welcomeMessage) {
        chatMessages.appendChild(welcomeMessage);
    }
}

// Initialize chatbot when page loads
document.addEventListener('DOMContentLoaded', initChatbot);