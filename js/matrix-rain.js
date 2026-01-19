/**
 * Matrix Rain Effect
 * Canvas-based falling character animation for Matrix theme
 */

(function() {
    'use strict';

    // Configuration
    const CONFIG = {
        fontSize: 16,
        speed: 50, // Lower = faster
        columns: null, // Calculated based on canvas width
        fadeSpeed: 0.05
    };

    // Character sets for Matrix effect
    const KATAKANA = 'アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリルレロワヲン';
    const LATIN = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    const NUMBERS = '0123456789';
    const SYMBOLS = '+-*/<>=|[]{}';
    const ALL_CHARS = KATAKANA + LATIN + NUMBERS + SYMBOLS;

    // Canvas and context
    let canvas;
    let ctx;
    let columns = [];
    let animationId;

    /**
     * Get a random character from the character set
     */
    function getRandomCharacter() {
        return ALL_CHARS[Math.floor(Math.random() * ALL_CHARS.length)];
    }

    /**
     * Initialize a column with random properties
     */
    function initializeColumn(index) {
        return {
            y: Math.random() * canvas.height, // Random starting position
            speed: Math.random() * 2 + 1, // Random speed multiplier (1-3x)
            char: getRandomCharacter(),
            opacity: Math.random() * 0.5 + 0.5 // Random opacity (0.5-1)
        };
    }

    /**
     * Initialize the Matrix rain effect
     */
    function initializeMatrixRain() {
        canvas = document.getElementById('matrix-rain');
        if (!canvas) {
            console.error('Matrix rain canvas not found');
            return;
        }

        ctx = canvas.getContext('2d');

        // Set canvas size to window size
        resizeCanvas();

        // Initialize columns
        CONFIG.columns = Math.floor(canvas.width / CONFIG.fontSize);
        columns = [];
        for (let i = 0; i < CONFIG.columns; i++) {
            columns[i] = initializeColumn(i);
        }

        // Start animation
        animate();

        // Handle window resize
        window.addEventListener('resize', handleWindowResize);
    }

    /**
     * Resize canvas to match window size
     */
    function resizeCanvas() {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    }

    /**
     * Handle window resize event
     */
    function handleWindowResize() {
        resizeCanvas();
        CONFIG.columns = Math.floor(canvas.width / CONFIG.fontSize);

        // Reinitialize columns if needed
        if (columns.length > CONFIG.columns) {
            columns = columns.slice(0, CONFIG.columns);
        } else {
            while (columns.length < CONFIG.columns) {
                columns.push(initializeColumn(columns.length));
            }
        }
    }

    /**
     * Draw the Matrix rain effect
     */
    function drawMatrixRain() {
        // Create trail effect with semi-transparent black
        ctx.fillStyle = 'rgba(0, 0, 0, 0.05)';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        // Set font for characters
        ctx.font = `${CONFIG.fontSize}px monospace`;

        // Draw each column
        for (let i = 0; i < columns.length; i++) {
            const column = columns[i];

            // Set color with opacity for fade effect
            ctx.fillStyle = `rgba(0, 255, 0, ${column.opacity})`;

            // Draw character
            const x = i * CONFIG.fontSize;
            ctx.fillText(column.char, x, column.y);

            // Update column position
            column.y += CONFIG.fontSize * column.speed;

            // Reset column if it goes off screen
            if (column.y > canvas.height) {
                column.y = 0;
                column.char = getRandomCharacter();
                column.speed = Math.random() * 2 + 1;
                column.opacity = Math.random() * 0.5 + 0.5;
            }

            // Randomly change character
            if (Math.random() > 0.975) {
                column.char = getRandomCharacter();
            }

            // Randomly fade character
            if (Math.random() > 0.95) {
                column.opacity = Math.max(0.2, column.opacity - CONFIG.fadeSpeed);
            } else if (column.opacity < 1) {
                column.opacity = Math.min(1, column.opacity + CONFIG.fadeSpeed / 2);
            }
        }
    }

    /**
     * Animation loop
     */
    function animate() {
        drawMatrixRain();

        // Control animation speed
        setTimeout(() => {
            animationId = requestAnimationFrame(animate);
        }, CONFIG.speed);
    }

    /**
     * Stop the animation
     */
    function stopMatrixRain() {
        if (animationId) {
            cancelAnimationFrame(animationId);
        }
        window.removeEventListener('resize', handleWindowResize);
    }

    // Initialize on DOM content loaded
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initializeMatrixRain);
    } else {
        initializeMatrixRain();
    }

    // Export for external control if needed
    window.MatrixRain = {
        start: initializeMatrixRain,
        stop: stopMatrixRain
    };
})();
