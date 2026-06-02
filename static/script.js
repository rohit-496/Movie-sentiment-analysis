document.addEventListener('DOMContentLoaded', () => {
    // Elements
    const textarea = document.getElementById('review-text');
    const charCount = document.getElementById('char-count');
    const clearBtn = document.getElementById('clear-btn');
    const predictBtn = document.getElementById('predict-btn');
    const btnText = predictBtn.querySelector('.btn-text');
    const spinner = predictBtn.querySelector('.spinner');
    
    const resultsCard = document.getElementById('results-card');
    const sentimentBadge = document.getElementById('sentiment-badge');
    const resultEmoji = document.getElementById('result-emoji');
    const resultSentiment = document.getElementById('result-sentiment');
    
    const confidenceBar = document.getElementById('confidence-bar');
    const confidencePercentage = document.getElementById('confidence-percentage');
    
    const posBar = document.getElementById('pos-bar');
    const posVal = document.getElementById('pos-val');
    const negBar = document.getElementById('neg-bar');
    const negVal = document.getElementById('neg-val');
    
    const presetTags = document.querySelectorAll('.preset-tag');

    const CIR_CIRCUMFERENCE = 314.16; // 2 * PI * 50

    // Character Counter
    textarea.addEventListener('input', () => {
        const length = textarea.value.length;
        charCount.textContent = `${length} / 5000 characters`;
    });

    // Clear Textarea
    clearBtn.addEventListener('click', () => {
        textarea.value = '';
        charCount.textContent = '0 / 5000 characters';
        resultsCard.classList.add('hidden');
        textarea.focus();
    });

    // Preset Templates click handlers
    presetTags.forEach(tag => {
        tag.addEventListener('click', () => {
            const text = tag.getAttribute('data-text');
            textarea.value = text;
            charCount.textContent = `${text.length} / 5000 characters`;
            
            // Remove active style from other tags and add to clicked
            presetTags.forEach(t => t.style.borderColor = '');
            tag.style.borderColor = tag.classList.contains('pos') ? 'var(--positive)' : 
                                    tag.classList.contains('neg') ? 'var(--negative)' : 'var(--accent-secondary)';
            
            // Auto predict when clicking template
            predictSentiment();
        });
    });

    // Run prediction
    predictBtn.addEventListener('click', predictSentiment);

    async function predictSentiment() {
        const text = textarea.value.trim();
        if (!text) {
            alert('Please enter some text to analyze.');
            textarea.focus();
            return;
        }

        // Set loading state
        predictBtn.disabled = true;
        btnText.textContent = 'Analyzing...';
        spinner.classList.remove('hidden');

        try {
            const response = await fetch('/predict', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ text })
            });

            if (!response.ok) {
                const errData = await response.json();
                throw new Error(errData.error || 'Server error occurred');
            }

            const result = await response.json();
            
            // Render Results
            displayResults(result);

        } catch (error) {
            console.error('Error during prediction:', error);
            alert(`Analysis failed: ${error.message}`);
        } finally {
            // Restore button state
            predictBtn.disabled = false;
            btnText.textContent = 'Predict Sentiment';
            spinner.classList.add('hidden');
        }
    }

    function displayResults(data) {
        // Show the results section
        resultsCard.classList.remove('hidden');

        // Reset class lists
        sentimentBadge.className = 'sentiment-indicator';
        
        const sentiment = data.sentiment;
        const confidence = data.confidence;
        
        // Update sentiment indicator details
        if (sentiment === 'positive') {
            sentimentBadge.classList.add('positive-result');
            resultEmoji.textContent = '😊';
            resultSentiment.textContent = 'Positive';
        } else {
            sentimentBadge.classList.add('negative-result');
            resultEmoji.textContent = '😢';
            resultSentiment.textContent = 'Negative';
        }

        // Circular confidence animation
        const offset = CIR_CIRCUMFERENCE - (confidence * CIR_CIRCUMFERENCE);
        confidenceBar.style.strokeDashoffset = offset;
        confidencePercentage.textContent = `${Math.round(confidence * 100)}%`;

        // Distribution chart bars animation
        const posPercent = Math.round(data.probabilities.positive * 100);
        const negPercent = Math.round(data.probabilities.negative * 100);

        posBar.style.width = `${posPercent}%`;
        posVal.textContent = `${posPercent}%`;
        negBar.style.width = `${negPercent}%`;
        negVal.textContent = `${negPercent}%`;

        // Smooth scroll to results
        resultsCard.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
});
