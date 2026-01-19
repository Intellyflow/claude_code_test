/**
 * Webhook Integration
 * Handles communication with n8n webhook for chatbot responses
 */

(function() {
    'use strict';

    // Configuration
    const CONFIG = {
        maxRetries: 3,
        retryDelay: 2000, // 2 seconds
        timeout: 30000 // 30 seconds
    };

    /**
     * Send message to n8n webhook
     * @param {string} message - User message text
     * @returns {Promise<Object>} Response from webhook
     */
    async function sendMessage(message) {
        // Wait for config initialization
        await window.MatrixConfig._initPromise;

        const webhookUrl = await window.MatrixConfig.getWebhookUrl();

        if (!webhookUrl) {
            throw new Error('Webhook URL not configured. Please set it via query parameter: ?webhook=YOUR_URL');
        }

        const sessionId = window.MatrixConfig.getSessionId();

        // Prepare request payload
        const payload = {
            message: message,
            timestamp: Date.now(),
            sessionId: sessionId
        };

        // Send request with retry logic
        return await sendWithRetry(webhookUrl, payload, 0);
    }

    /**
     * Send request with automatic retry on failure
     */
    async function sendWithRetry(url, payload, attempt) {
        try {
            const response = await sendRequest(url, payload);
            return response;
        } catch (error) {
            // Check if we should retry
            if (attempt < CONFIG.maxRetries - 1 && isRetriableError(error)) {
                console.warn(`Request failed (attempt ${attempt + 1}/${CONFIG.maxRetries}), retrying...`);

                // Wait before retrying
                await sleep(CONFIG.retryDelay);

                // Retry
                return await sendWithRetry(url, payload, attempt + 1);
            } else {
                // Max retries reached or non-retriable error
                throw error;
            }
        }
    }

    /**
     * Send HTTP GET request to webhook with query parameters
     */
    async function sendRequest(url, payload) {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), CONFIG.timeout);

        try {
            // Build URL with query parameters for GET request
            const params = new URLSearchParams({
                message: payload.message,
                sessionId: payload.sessionId,
                timestamp: payload.timestamp.toString()
            });
            const requestUrl = `${url}?${params.toString()}`;

            const response = await fetch(requestUrl, {
                method: 'GET',
                signal: controller.signal
            });

            clearTimeout(timeoutId);

            // Check if response is OK
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status} ${response.statusText}`);
            }

            // Parse response
            const data = await response.json();
            return parseWebhookResponse(data);

        } catch (error) {
            clearTimeout(timeoutId);

            // Handle different error types
            if (error.name === 'AbortError') {
                throw new Error('Request timeout - server took too long to respond');
            } else if (error instanceof TypeError && error.message.includes('Failed to fetch')) {
                throw new Error('Network error - check your connection and webhook URL');
            } else {
                throw error;
            }
        }
    }

    /**
     * Parse webhook response and extract bot message
     */
    function parseWebhookResponse(data) {
        // Handle different response formats
        // Format 1: { message: "bot response" }
        if (data.message) {
            return {
                message: data.message,
                status: data.status || 'success'
            };
        }

        // Format 2: { response: "bot response" }
        if (data.response) {
            return {
                message: data.response,
                status: data.status || 'success'
            };
        }

        // Format 3: { text: "bot response" }
        if (data.text) {
            return {
                message: data.text,
                status: data.status || 'success'
            };
        }

        // Format 4: Direct string response
        if (typeof data === 'string') {
            return {
                message: data,
                status: 'success'
            };
        }

        // Format 5: n8n standard format { data: { ... } }
        if (data.data && data.data.message) {
            return {
                message: data.data.message,
                status: 'success'
            };
        }

        // Unknown format
        throw new Error('Invalid response format from webhook');
    }

    /**
     * Check if error is retriable
     */
    function isRetriableError(error) {
        const errorMessage = error.message.toLowerCase();

        // Retriable errors
        const retriablePatterns = [
            'network error',
            'timeout',
            'failed to fetch',
            'connection',
            'econnrefused'
        ];

        return retriablePatterns.some(pattern =>
            errorMessage.includes(pattern)
        );
    }

    /**
     * Sleep for specified milliseconds
     */
    function sleep(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    /**
     * Test webhook connection
     */
    async function testConnection() {
        try {
            const response = await sendMessage('test');
            console.log('Webhook connection test successful:', response);
            return true;
        } catch (error) {
            console.error('Webhook connection test failed:', error);
            return false;
        }
    }

    /**
     * Format error message for display
     */
    function formatErrorMessage(error) {
        const errorMessage = error.message || 'Unknown error';

        // User-friendly error messages
        if (errorMessage.includes('not configured')) {
            return '[ERROR] Webhook URL not configured. Add ?webhook=YOUR_URL to the page URL.';
        } else if (errorMessage.includes('timeout')) {
            return '[ERROR] Connection timeout. Server is not responding.';
        } else if (errorMessage.includes('Network error')) {
            return '[ERROR] Network error. Check your connection and webhook URL.';
        } else if (errorMessage.includes('HTTP error')) {
            return `[ERROR] Server error: ${errorMessage}`;
        } else if (errorMessage.includes('Invalid response')) {
            return '[ERROR] Invalid response from server. Check your n8n workflow.';
        } else {
            return `[ERROR] ${errorMessage}`;
        }
    }

    // Export webhook API
    window.MatrixWebhook = {
        sendMessage,
        testConnection,
        formatErrorMessage
    };
})();
