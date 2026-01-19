/**
 * Configuration Management
 * Handles webhook URL storage, session management, and settings
 */

(function() {
    'use strict';

    // Storage keys
    const STORAGE_KEYS = {
        webhookUrl: 'matrix-webhook-url',
        chatHistory: 'matrix-chat-history',
        sessionId: 'matrix-session-id'
    };

    // Default configuration
    const DEFAULT_CONFIG = {
        webhookUrl: '', // Will be loaded from Vercel environment or query parameter
        maxHistorySize: 100, // Maximum number of messages to store
        requestTimeout: 30000 // 30 seconds
    };

    /**
     * Generate a unique session ID
     */
    function generateSessionId() {
        return 'session_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
    }

    /**
     * Get the session ID (create if doesn't exist)
     */
    function getSessionId() {
        let sessionId = sessionStorage.getItem(STORAGE_KEYS.sessionId);

        if (!sessionId) {
            sessionId = generateSessionId();
            sessionStorage.setItem(STORAGE_KEYS.sessionId, sessionId);
        }

        return sessionId;
    }

    /**
     * Validate webhook URL format
     */
    function validateWebhookUrl(url) {
        if (!url || typeof url !== 'string') {
            return false;
        }

        // Basic URL validation
        try {
            const urlObj = new URL(url);
            return urlObj.protocol === 'http:' || urlObj.protocol === 'https:';
        } catch (e) {
            return false;
        }
    }

    /**
     * Fetch configuration from Vercel serverless function
     */
    async function fetchVercelConfig() {
        try {
            // Detect if running on Vercel (check domain)
            const isProduction = !window.location.hostname.includes('localhost') &&
                                !window.location.hostname.includes('127.0.0.1');

            if (!isProduction) {
                return null; // Skip on localhost
            }

            const response = await fetch('/api/config', {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json'
                }
            });

            if (!response.ok) {
                console.warn('Failed to fetch Vercel config:', response.status);
                return null;
            }

            const config = await response.json();

            if (config.webhookUrl && validateWebhookUrl(config.webhookUrl)) {
                console.log('✅ Loaded webhook URL from Vercel environment');
                return config.webhookUrl;
            }

            return null;
        } catch (error) {
            console.warn('Could not fetch Vercel config:', error.message);
            return null;
        }
    }

    /**
     * Get webhook URL from various sources (priority order)
     */
    async function getWebhookUrl() {
        // 1. Check URL query parameter (highest priority)
        const urlParams = new URLSearchParams(window.location.search);
        const queryWebhook = urlParams.get('webhook');
        if (queryWebhook && validateWebhookUrl(queryWebhook)) {
            localStorage.setItem(STORAGE_KEYS.webhookUrl, queryWebhook);
            return queryWebhook;
        }

        // 2. Check localStorage
        const storedWebhook = localStorage.getItem(STORAGE_KEYS.webhookUrl);
        if (storedWebhook && validateWebhookUrl(storedWebhook)) {
            return storedWebhook;
        }

        // 3. Fetch from Vercel environment (NEW!)
        const vercelWebhook = await fetchVercelConfig();
        if (vercelWebhook) {
            return vercelWebhook;
        }

        // 4. Check default configuration
        if (DEFAULT_CONFIG.webhookUrl && validateWebhookUrl(DEFAULT_CONFIG.webhookUrl)) {
            return DEFAULT_CONFIG.webhookUrl;
        }

        // 5. Return empty string (will need configuration)
        return '';
    }

    /**
     * Set webhook URL
     */
    function setWebhookUrl(url) {
        if (!validateWebhookUrl(url)) {
            throw new Error('Invalid webhook URL format');
        }

        localStorage.setItem(STORAGE_KEYS.webhookUrl, url);
        console.log('Webhook URL updated:', url);
        return true;
    }

    /**
     * Get chat history from localStorage
     */
    function getChatHistory() {
        try {
            const history = localStorage.getItem(STORAGE_KEYS.chatHistory);
            return history ? JSON.parse(history) : [];
        } catch (e) {
            console.error('Error loading chat history:', e);
            return [];
        }
    }

    /**
     * Save chat history to localStorage
     */
    function saveChatHistory(history) {
        try {
            // Limit history size
            const limitedHistory = history.slice(-DEFAULT_CONFIG.maxHistorySize);
            localStorage.setItem(STORAGE_KEYS.chatHistory, JSON.stringify(limitedHistory));
        } catch (e) {
            console.error('Error saving chat history:', e);
        }
    }

    /**
     * Clear chat history
     */
    function clearChatHistory() {
        localStorage.removeItem(STORAGE_KEYS.chatHistory);
        console.log('Chat history cleared');
    }

    /**
     * Clear all stored data
     */
    function clearAllData() {
        localStorage.removeItem(STORAGE_KEYS.webhookUrl);
        localStorage.removeItem(STORAGE_KEYS.chatHistory);
        sessionStorage.removeItem(STORAGE_KEYS.sessionId);
        console.log('All data cleared');
    }

    /**
     * Get configuration value
     */
    function getConfig(key) {
        return DEFAULT_CONFIG[key];
    }

    /**
     * Initialize configuration
     */
    async function initializeConfig() {
        const webhookUrl = await getWebhookUrl(); // Now async!
        const sessionId = getSessionId();

        console.log('Configuration initialized');
        console.log('Session ID:', sessionId);

        if (webhookUrl) {
            console.log('Webhook URL configured:', webhookUrl);
        } else {
            console.warn('Webhook URL not configured.');
            console.log('Set via: ?webhook=https://your-n8n-instance.com/webhook/id');
        }

        return {
            webhookUrl,
            sessionId
        };
    }

    // Create initialization promise
    const initPromise = document.readyState === 'loading'
        ? new Promise(resolve => document.addEventListener('DOMContentLoaded', () => resolve(initializeConfig())))
        : initializeConfig();

    // Export configuration API
    window.MatrixConfig = {
        // Getters
        getWebhookUrl,
        getSessionId,
        getChatHistory,
        getConfig,

        // Setters
        setWebhookUrl,
        saveChatHistory,

        // Actions
        clearChatHistory,
        clearAllData,
        validateWebhookUrl,
        initialize: initializeConfig,

        // Constants
        STORAGE_KEYS,

        // Initialization state (NEW!)
        _initPromise: initPromise
    };
})();
