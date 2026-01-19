/**
 * Chat Interface
 * Handles chat UI, message management, and user interactions
 */

(function() {
    'use strict';

    // DOM elements
    let messagesContainer;
    let chatForm;
    let messageInput;
    let submitButton;
    let statusElement;
    let loadingElement;

    // State
    let messageHistory = [];
    let isProcessing = false;

    /**
     * Initialize chat interface
     */
    function initializeChat() {
        // Get DOM elements
        messagesContainer = document.getElementById('messages');
        chatForm = document.getElementById('chat-form');
        messageInput = document.getElementById('message-input');
        submitButton = chatForm.querySelector('button[type="submit"]');
        statusElement = document.getElementById('status');
        loadingElement = document.getElementById('loading');

        if (!messagesContainer || !chatForm || !messageInput) {
            console.error('Required DOM elements not found');
            return;
        }

        // Clear old message history on page load
        clearMessages();

        // Setup event listeners
        chatForm.addEventListener('submit', handleFormSubmit);

        // Focus input
        messageInput.focus();

        console.log('Chat interface initialized');
    }

    /**
     * Handle form submission
     */
    async function handleFormSubmit(e) {
        e.preventDefault();

        if (isProcessing) {
            return;
        }

        const message = messageInput.value.trim();

        if (!message) {
            return;
        }

        // Clear input
        messageInput.value = '';

        // Send message
        await sendUserMessage(message);
    }

    /**
     * Send user message and get bot response
     */
    async function sendUserMessage(text) {
        try {
            // Set processing state
            isProcessing = true;
            updateUI({ processing: true });

            // Add user message to chat
            addMessage(text, 'user');

            // Show loading indicator
            showLoading();

            // Send to webhook
            const response = await window.MatrixWebhook.sendMessage(text);

            // Hide loading indicator
            hideLoading();

            // Add bot response to chat
            if (response && response.message) {
                addMessage(response.message, 'bot');
            } else {
                throw new Error('No response from server');
            }

            // Update status
            updateStatus('[ READY ]');

        } catch (error) {
            console.error('Error sending message:', error);

            // Hide loading indicator
            hideLoading();

            // Display error
            const errorMessage = window.MatrixWebhook.formatErrorMessage(error);
            displayError(errorMessage);

            // Update status
            updateStatus('[ ERROR ]');

        } finally {
            // Reset processing state
            isProcessing = false;
            updateUI({ processing: false });

            // Focus input
            messageInput.focus();
        }
    }

    /**
     * Add message to chat
     */
    function addMessage(text, sender) {
        if (!text || !sender) {
            return;
        }

        // Create message object
        const message = {
            id: generateMessageId(),
            text: text,
            sender: sender, // 'user' or 'bot'
            timestamp: Date.now()
        };

        // Add to history
        messageHistory.push(message);

        // Save history
        saveHistory();

        // Render message
        renderMessage(message);

        // Scroll to bottom
        scrollToBottom();
    }

    /**
     * Render message in the DOM
     */
    function renderMessage(message) {
        const messageElement = document.createElement('div');
        messageElement.className = `message ${message.sender}`;
        messageElement.setAttribute('data-id', message.id);

        const labelElement = document.createElement('div');
        labelElement.className = 'message-label';
        labelElement.textContent = message.sender === 'user' ? '[ YOU ]' : '[ MATRIX ]';

        const contentElement = document.createElement('div');
        contentElement.className = 'message-content';
        contentElement.textContent = message.text;

        messageElement.appendChild(labelElement);
        messageElement.appendChild(contentElement);

        // Insert before loading indicator
        messagesContainer.insertBefore(messageElement, loadingElement);
    }

    /**
     * Display error message
     */
    function displayError(errorText) {
        const errorElement = document.createElement('div');
        errorElement.className = 'message bot';

        const labelElement = document.createElement('div');
        labelElement.className = 'message-label';
        labelElement.textContent = '[ SYSTEM ]';

        const contentElement = document.createElement('div');
        contentElement.className = 'message-content error-message';
        contentElement.textContent = errorText;

        errorElement.appendChild(labelElement);
        errorElement.appendChild(contentElement);

        messagesContainer.insertBefore(errorElement, loadingElement);
        scrollToBottom();
    }

    /**
     * Show loading indicator
     */
    function showLoading() {
        if (loadingElement) {
            loadingElement.classList.add('active');
            scrollToBottom();
        }
    }

    /**
     * Hide loading indicator
     */
    function hideLoading() {
        if (loadingElement) {
            loadingElement.classList.remove('active');
        }
    }

    /**
     * Update status text
     */
    function updateStatus(text) {
        if (statusElement) {
            statusElement.textContent = text;
        }
    }

    /**
     * Update UI based on state
     */
    function updateUI({ processing }) {
        if (submitButton) {
            submitButton.disabled = processing;
        }

        if (messageInput) {
            messageInput.disabled = processing;
        }

        if (processing) {
            updateStatus('[ CONNECTING... ]');
        } else {
            updateStatus('[ READY ]');
        }
    }

    /**
     * Scroll messages container to bottom
     */
    function scrollToBottom() {
        if (messagesContainer) {
            messagesContainer.scrollTop = messagesContainer.scrollHeight;
        }
    }

    /**
     * Load message history from storage
     */
    function loadHistory() {
        try {
            const history = window.MatrixConfig.getChatHistory();

            if (history && history.length > 0) {
                messageHistory = history;

                // Render all messages
                history.forEach(message => {
                    renderMessage(message);
                });

                scrollToBottom();
                console.log(`Loaded ${history.length} messages from history`);
            }
        } catch (error) {
            console.error('Error loading history:', error);
        }
    }

    /**
     * Save message history to storage
     */
    function saveHistory() {
        try {
            window.MatrixConfig.saveChatHistory(messageHistory);
        } catch (error) {
            console.error('Error saving history:', error);
        }
    }

    /**
     * Clear all messages
     */
    function clearMessages() {
        messageHistory = [];
        window.MatrixConfig.clearChatHistory();

        // Remove all message elements (except loading)
        const messages = messagesContainer.querySelectorAll('.message:not(#loading)');
        messages.forEach(msg => msg.remove());

        console.log('Messages cleared');
    }

    /**
     * Generate unique message ID
     */
    function generateMessageId() {
        return 'msg_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
    }

    /**
     * Add keyboard shortcuts
     */
    function setupKeyboardShortcuts() {
        document.addEventListener('keydown', (e) => {
            // Ctrl/Cmd + L to clear chat
            if ((e.ctrlKey || e.metaKey) && e.key === 'l') {
                e.preventDefault();
                if (confirm('Clear all messages?')) {
                    clearMessages();
                }
            }

            // Ctrl/Cmd + K to focus input
            if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
                e.preventDefault();
                messageInput.focus();
            }
        });
    }

    // Export chat API
    window.MatrixChat = {
        addMessage,
        clearMessages,
        sendMessage: sendUserMessage
    };

    // Initialize on DOM ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => {
            initializeChat();
            setupKeyboardShortcuts();
        });
    } else {
        initializeChat();
        setupKeyboardShortcuts();
    }
})();
