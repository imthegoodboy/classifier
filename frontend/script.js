const CONFIG = {
    // In a real production app, this would come from a build process or a config fetch
    API_URL: 'http://localhost:5000'
};

async function analyzeSentiment() {
    const text = document.getElementById('textInput').value.trim();
    if (!text) {
        alert("Please enter some text!");
        return;
    }

    const btn = document.getElementById('analyzeBtn');
    const resultArea = document.getElementById('resultArea');
    const loader = document.getElementById('loader');
    const content = document.getElementById('resultContent');

    // UI Reset
    btn.disabled = true;
    btn.style.opacity = '0.7';
    resultArea.className = 'result-visible';
    content.style.display = 'none';
    loader.style.display = 'block';

    try {
        const response = await fetch(`${CONFIG.API_URL}/analyze`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ text: text })
        });

        if (!response.ok) {
            throw new Error('Network response was not ok');
        }

        const data = await response.json();
        const topResult = data[0]; // Assuming list output from pipeline

        displayResult(topResult);

    } catch (error) {
        console.error('Error:', error);
        alert("Failed to analyze sentiment. Is the backend running?");
    } finally {
        btn.disabled = false;
        btn.style.opacity = '1';
        loader.style.display = 'none';
        content.style.display = 'block';
    }
}

function displayResult(result) {
    const label = document.getElementById('emotionLabel');
    const score = document.getElementById('confidenceScore');
    const bar = document.getElementById('confidenceBar');
    const emoji = document.getElementById('emotionEmoji');

    const emotion = result.label;
    const confidence = Math.round(result.score * 100);

    label.innerText = emotion;
    score.innerText = `${confidence}%`;

    // Trigger reflow for animation
    bar.style.width = '0%';
    setTimeout(() => {
        bar.style.width = `${confidence}%`;
    }, 50);

    // Set Emoji based on emotion (j-hartmann/emotion-english-distilroberta-base labels)
    const emojis = {
        'joy': '😄',
        'sadness': '😢',
        'anger': '😡',
        'fear': '😱',
        'surprise': '😲',
        'disgust': '🤢',
        'neutral': '😐'
    };

    emoji.innerText = emojis[emotion] || '🤔';
}
