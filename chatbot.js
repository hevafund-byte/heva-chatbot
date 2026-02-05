// DOM Elements
const chatMessages = document.getElementById('chatMessages');
const userInput = document.getElementById('userInput');
const sendButton = document.getElementById('sendButton');
const clearChatButton = document.getElementById('clearChat');
const toggleSoundButton = document.getElementById('toggleSound');
const loadingOverlay = document.getElementById('loadingOverlay');
const quickActionButtons = document.querySelectorAll('.action-btn');
const grantCards = document.querySelectorAll('.grant-card');
const resourceLinks = document.querySelectorAll('.resource-link');

// State Management
let chatHistory = [];
let soundEnabled = true;
let currentFlow = null;

// Initialize chatbot
function initChatbot() {
    // Hide loading overlay
    setTimeout(() => {
        loadingOverlay.style.display = 'none';
    }, 1500);
    
    // Load saved chat history
    loadChatHistory();
    
    // Add welcome message if no history
    if (chatHistory.length === 0) {
        showWelcomeMessage();
    }
    
    // Set up event listeners
    sendButton.addEventListener('click', sendMessage);
    userInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            sendMessage();
        }
    });
    
    clearChatButton.addEventListener('click', clearChat);
    toggleSoundButton.addEventListener('click', toggleSound);
    
    // Quick action buttons
    quickActionButtons.forEach(button => {
        button.addEventListener('click', (e) => {
            const action = e.currentTarget.dataset.action;
            handleQuickAction(action);
        });
    });
    
    // Grant cards
    grantCards.forEach(card => {
        card.addEventListener('click', (e) => {
            const grantType = e.currentTarget.dataset.grant;
            handleGrantClick(grantType);
        });
    });
    
    // Resource links
    resourceLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const resource = e.currentTarget.dataset.link;
            showResource(resource);
        });
    });
    
    // Focus on input
    userInput.focus();
}

// Show welcome message
function showWelcomeMessage() {
    const welcomeFlow = hevaKnowledge.conversation_flow.welcome;
    
    const welcomeMessage = `
        <div class="message bot-message">
            <div class="message-header">
                <div class="message-icon">
                    <i class="fas fa-robot"></i>
                </div>
                <strong>HEVA Assistant</strong>
            </div>
            <div class="message-content">
                ${welcomeFlow.message}
            </div>
            <div class="option-buttons" id="welcomeOptions">
                ${welcomeFlow.options.map(option => `
                    <button class="option-btn" data-action="${option.action}">
                        <i class="fas fa-${getIconForAction(option.action)}"></i>
                        ${option.text}
                    </button>
                `).join('')}
            </div>
            <div class="message-time">${getCurrentTime()}</div>
        </div>
    `;
    
    chatMessages.innerHTML = welcomeMessage;
    
    // Add event listeners to option buttons
    setTimeout(() => {
        document.querySelectorAll('#welcomeOptions .option-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const action = e.currentTarget.dataset.action;
                handleQuickAction(action);
            });
        });
    }, 100);
}

// Get icon for action
function getIconForAction(action) {
    const icons = {
        'about_heva': 'info-circle',
        'funding_options': 'hand-holding-usd',
        'check_eligibility': 'check-circle',
        'how_to_apply': 'edit',
        'contact_human': 'comments',
        'about_sanara': 'palette',
        'sanara_funding': 'money-bill-wave',
        'main_menu': 'home'
    };
    return icons[action] || 'arrow-right';
}

// Handle quick actions
function handleQuickAction(action) {
    let response = '';
    let options = [];
    
    switch(action) {
        case 'aboutHeva':
        case 'about_heva':
            response = hevaKnowledge.conversation_flow.about_heva.message;
            options = hevaKnowledge.conversation_flow.about_heva.options;
            break;
        case 'about_sanara':
            response = hevaKnowledge.conversation_flow.about_sanara.message;
            options = hevaKnowledge.conversation_flow.about_sanara.options;
            break;
        case 'grants':
        case 'funding_options':
            response = formatFundingResponse('all');
            options = [
                {text: "Ota Hatua Details", action: "grant_details_hatua"},
                {text: "Ota Pamoja Details", action: "grant_details_pamoja"},
                {text: "Check Eligibility", action: "check_eligibility"},
                {text: "Main Menu", action: "main_menu"}
            ];
            break;
        case 'eligibility':
        case 'check_eligibility':
            response = formatEligibilityResponse('general');
            options = [
                {text: "Individual Eligibility", action: "eligibility_individual"},
                {text: "Collective Eligibility", action: "eligibility_collective"},
                {text: "CBO Eligibility", action: "eligibility_cbo"},
                {text: "Main Menu", action: "main_menu"}
            ];
            break;
        case 'apply':
        case 'how_to_apply':
            response = formatApplicationResponse('general');
            options = [
                {text: "Ota Hatua Application", action: "apply_hatua"},
                {text: "Ota Pamoja Application", action: "apply_pamoja"},
                {text: "CBO Application", action: "apply_cbo"},
                {text: "Main Menu", action: "main_menu"}
            ];
            break;
        case 'contact_human':
        case 'contact':
            response = formatContactResponse();
            options = [
                {text: "Call Now", action: "call_now"},
                {text: "Send Email", action: "send_email"},
                {text: "Visit Website", action: "visit_website"},
                {text: "Main Menu", action: "main_menu"}
            ];
            break;
        case 'main_menu':
            showWelcomeMessage();
            return;
        default:
            response = "I'll help you with that! Please choose an option below:";
            options = hevaKnowledge.conversation_flow.welcome.options;
    }
    
    addBotMessage(response, options);
}

// Handle grant card clicks
function handleGrantClick(grantType) {
    let response = '';
    let options = [];
    
    switch(grantType) {
        case 'hatua':
            response = formatGrantResponse('ota_hatua');
            options = [
                {text: "Check Eligibility", action: "eligibility_individual"},
                {text: "How to Apply", action: "apply_hatua"},
                {text: "Reporting Details", action: "reporting_details"},
                {text: "Back to Grants", action: "funding_options"}
            ];
            break;
        case 'pamoja':
            response = formatGrantResponse('ota_pamoja');
            options = [
                {text: "Check Eligibility", action: "eligibility_collective"},
                {text: "How to Apply", action: "apply_pamoja"},
                {text: "Required Documents", action: "documents_pamoja"},
                {text: "Back to Grants", action: "funding_options"}
            ];
            break;
        case 'cbo':
            response = formatGrantResponse('cbo_grants');
            options = [
                {text: "Check Eligibility", action: "eligibility_cbo"},
                {text: "How to Apply", action: "apply_cbo"},
                {text: "Focus Areas", action: "value_chains"},
                {text: "Back to Grants", action: "funding_options"}
            ];
            break;
    }
    
    addBotMessage(response, options);
}

// Show resource information
function showResource(resource) {
    let response = '';
    let options = [];
    
    switch(resource) {
        case 'sanara':
            response = formatResponse(hevaKnowledge.programs.sanara);
            options = [
                {text: "Sanara Funding", action: "sanara_funding"},
                {text: "Eligibility", action: "check_eligibility"},
                {text: "How to Apply", action: "how_to_apply"},
                {text: "Main Menu", action: "main_menu"}
            ];
            break;
        case 'application':
            response = `<strong>APPLICATION CHECKLIST</strong><br><br>`;
            response += `<strong>For Individuals:</strong><br>`;
            response += `• ID Copy<br>• KRA PIN<br>• Business Registration (if any)<br>• Bank Account Details<br>• Reference Letter<br>• Business Plan<br>• Budget Template<br><br>`;
            response += `<strong>For Collectives:</strong><br>`;
            response += `• All members' IDs<br>• Joint Bank Account Details<br>• Memorandum of Understanding<br>• Reference Letters<br>• Collective Business Plan<br>• Budget Template<br><br>`;
            response += `<strong>For CBOs:</strong><br>`;
            response += `• Registration Certificate<br>• Board List<br>• 6+ Months Operation Proof<br>• Bank Statements<br>• Previous Project Reports<br>• Proposal and Budget`;
            options = [
                {text: "Start Application", action: "how_to_apply"},
                {text: "Required Documents", action: "documents_all"},
                {text: "Contact Support", action: "contact_human"},
                {text: "Main Menu", action: "main_menu"}
            ];
            break;
        case 'faq':
            response = `<strong>FREQUENTLY ASKED QUESTIONS</strong><br><br>`;
            for (const [key, answer] of Object.entries(hevaKnowledge.faq)) {
                response += `<strong>Q: ${key.replace(/_/g, ' ').toUpperCase()}?</strong><br>`;
                response += `A: ${answer}<br><br>`;
            }
            options = hevaKnowledge.conversation_flow.welcome.options;
            break;
        case 'reporting':
            response = formatReportingResponse();
            options = [
                {text: "Reporting Templates", action: "templates"},
                {text: "Deadlines", action: "deadlines"},
                {text: "Contact M&E Team", action: "contact_human"},
                {text: "Main Menu", action: "main_menu"}
            ];
            break;
    }
    
    addBotMessage(response, options);
}

// Send message
function sendMessage() {
    const message = userInput.value.trim();
    
    if (message === '') return;
    
    // Add user message
    addUserMessage(message);
    
    // Clear input
    userInput.value = '';
    
    // Show typing indicator
    showTypingIndicator();
    
    // Get response after delay
    setTimeout(() => {
        removeTypingIndicator();
        
        // Get bot response
        const botResponse = getEnhancedResponse(message);
        
        // Add options based on query
        let options = [];
        if (message.toLowerCase().includes('grant') || message.toLowerCase().includes('fund')) {
            options = [
                {text: "More Grant Details", action: "funding_options"},
                {text: "Check Eligibility", action: "check_eligibility"},
                {text: "How to Apply", action: "how_to_apply"},
                {text: "Main Menu", action: "main_menu"}
            ];
        } else if (message.toLowerCase().includes('eligib')) {
            options = [
                {text: "Individual Criteria", action: "eligibility_individual"},
                {text: "Collective Criteria", action: "eligibility_collective"},
                {text: "CBO Criteria", action: "eligibility_cbo"},
                {text: "Main Menu", action: "main_menu"}
            ];
        } else {
            options = hevaKnowledge.conversation_flow.welcome.options;
        }
        
        addBotMessage(botResponse, options);
        
        // Save to history
        saveChatHistory();
    }, 1000 + Math.random() * 1000);
}

// Add user message to chat
function addUserMessage(message) {
    const messageDiv = document.createElement('div');
    messageDiv.className = 'message user-message new-message';
    
    messageDiv.innerHTML = `
        <div class="message-header">
            <div class="message-icon">
                <i class="fas fa-user"></i>
            </div>
            <strong>You</strong>
        </div>
        <div class="message-content">
            ${escapeHtml(message)}
        </div>
        <div class="message-time">${getCurrentTime()}</div>
    `;
    
    chatMessages.appendChild(messageDiv);
    scrollToBottom();
    
    // Play sound if enabled
    if (soundEnabled) {
        playSound('send');
    }
}

// Add bot message to chat
function addBotMessage(message, options = []) {
    const messageDiv = document.createElement('div');
    messageDiv.className = 'message bot-message new-message';
    
    let optionsHtml = '';
    if (options.length > 0) {
        optionsHtml = `
            <div class="option-buttons">
                ${options.map(option => `
                    <button class="option-btn" data-action="${option.action}">
                        <i class="fas fa-${getIconForAction(option.action)}"></i>
                        ${option.text}
                    </button>
                `).join('')}
            </div>
        `;
    }
    
    messageDiv.innerHTML = `
        <div class="message-header">
            <div class="message-icon">
                <i class="fas fa-robot"></i>
            </div>
            <strong>HEVA Assistant</strong>
        </div>
        <div class="message-content">
            ${message}
        </div>
        ${optionsHtml}
        <div class="message-time">${getCurrentTime()}</div>
    `;
    
    chatMessages.appendChild(messageDiv);
    scrollToBottom();
    
    // Add event listeners to option buttons
    setTimeout(() => {
        messageDiv.querySelectorAll('.option-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const action = e.currentTarget.dataset.action;
                handleQuickAction(action);
            });
        });
    }, 100);
    
    // Play sound if enabled
    if (soundEnabled) {
        playSound('receive');
    }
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
        <span>HEVA Assistant is typing...</span>
    `;
    
    chatMessages.appendChild(typingDiv);
    scrollToBottom();
}

// Remove typing indicator
function removeTypingIndicator() {
    const typingIndicator = document.getElementById('typingIndicator');
    if (typingIndicator) {
        typingIndicator.remove();
    }
}

// Clear chat history
function clearChat() {
    if (confirm('Are you sure you want to start a new conversation? This will clear all messages.')) {
        chatMessages.innerHTML = '';
        chatHistory = [];
        localStorage.removeItem('hevaChatHistory');
        showWelcomeMessage();
        
        // Play sound if enabled
        if (soundEnabled) {
            playSound('clear');
        }
    }
}

// Toggle sound
function toggleSound() {
    soundEnabled = !soundEnabled;
    const icon = toggleSoundButton.querySelector('i');
    
    if (soundEnabled) {
        icon.className = 'fas fa-volume-up';
        toggleSoundButton.title = 'Mute sounds';
        playSound('toggle');
    } else {
        icon.className = 'fas fa-volume-mute';
        toggleSoundButton.title = 'Unmute sounds';
    }
}

// Play sound
function playSound(type) {
    // Create audio context for simple sounds
    const audioContext = new (window.AudioContext || window.webkitAudioContext)();
    
    let frequency = 440;
    let duration = 0.1;
    
    switch(type) {
        case 'send':
            frequency = 523.25; // C5
            break;
        case 'receive':
            frequency = 659.25; // E5
            break;
        case 'clear':
            frequency = 392.00; // G4
            duration = 0.2;
            break;
        case 'toggle':
            frequency = 349.23; // F4
            break;
    }
    
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();
    
    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);
    
    oscillator.frequency.value = frequency;
    oscillator.type = 'sine';
    
    gainNode.gain.setValueAtTime(0.1, audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + duration);
    
    oscillator.start(audioContext.currentTime);
    oscillator.stop(audioContext.currentTime + duration);
}

// Save chat history
function saveChatHistory() {
    const messages = chatMessages.innerHTML;
    chatHistory = Array.from(chatMessages.querySelectorAll('.message')).map(msg => msg.outerHTML);
    
    try {
        localStorage.setItem('hevaChatHistory', JSON.stringify(chatHistory));
        localStorage.setItem('hevaChatTimestamp', new Date().getTime());
    } catch (e) {
        console.log('Could not save chat history:', e);
    }
}

// Load chat history
function loadChatHistory() {
    try {
        const savedHistory = localStorage.getItem('hevaChatHistory');
        const timestamp = localStorage.getItem('hevaChatTimestamp');
        
        if (savedHistory && timestamp) {
            const now = new Date().getTime();
            const oneDay = 24 * 60 * 60 * 1000;
            
            // Load if less than 1 day old
            if (now - timestamp < oneDay) {
                chatHistory = JSON.parse(savedHistory);
                chatMessages.innerHTML = chatHistory.join('');
                
                // Reattach event listeners
                setTimeout(() => {
                    document.querySelectorAll('.option-btn').forEach(btn => {
                        btn.addEventListener('click', (e) => {
                            const action = e.currentTarget.dataset.action;
                            handleQuickAction(action);
                        });
                    });
                }, 100);
            }
        }
    } catch (e) {
        console.log('Could not load chat history:', e);
    }
}

// Utility functions
function getCurrentTime() {
    const now = new Date();
    return now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

function scrollToBottom() {
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Initialize when page loads
document.addEventListener('DOMContentLoaded', initChatbot);