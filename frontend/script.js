// DOM Elements
const tabButtons = document.querySelectorAll('.tab-btn');
const tabContents = document.querySelectorAll('.tab-content');
const rangeInputs = document.querySelectorAll('input[type="range"]');
const llmProviderSelect = document.getElementById('llm-provider');
const contextLengthGroup = document.getElementById('context-length-group');
const geminiModelGroup = document.getElementById('gemini-model-group');
const runBtn = document.getElementById('run-btn');
const stopBtn = document.getElementById('stop-btn');

// WebSocket Connection
let websocket = null;

// Initialize the application
document.addEventListener('DOMContentLoaded', () => {
    // Tab switching functionality
    tabButtons.forEach(button => {
        button.addEventListener('click', () => {
            tabButtons.forEach(btn => btn.classList.remove('active'));
            tabContents.forEach(content => content.classList.remove('active'));
            
            button.classList.add('active');
            const tabId = button.getAttribute('data-tab');
            document.getElementById(tabId).classList.add('active');
        });
    });

    // Range input value displays
    rangeInputs.forEach(input => {
        const valueDisplay = document.getElementById(`${input.id}-value`);
        if (valueDisplay) {
            valueDisplay.textContent = input.value;
            input.addEventListener('input', () => {
                valueDisplay.textContent = input.value;
            });
        }
    });

    // LLM Provider change handler
    llmProviderSelect.addEventListener('change', () => {
        if (llmProviderSelect.value === 'ollama') {
            contextLengthGroup.style.display = 'block';
        } else {
            contextLengthGroup.style.display = 'none';
        }

        if (llmProviderSelect.value === 'gemini') {
            geminiModelGroup.style.display = 'block';
        } else {
            geminiModelGroup.style.display = 'none';
        }

        // Update API key placeholder
        const apiKeyInput = document.getElementById('llm-key');
        switch(llmProviderSelect.value) {
            case 'gemini':
                apiKeyInput.placeholder = "Enter Google AI Studio API key";
                break;
            case 'openai':
                apiKeyInput.placeholder = "Enter OpenAI API key";
                break;
            case 'anthropic':
                apiKeyInput.placeholder = "Enter Anthropic API key";
                break;
            default:
                apiKeyInput.placeholder = "Enter API key";
        }
    });

    // Initialize WebSocket connection
    connectWebSocket();

    // Run button handler
    runBtn.addEventListener('click', runAgent);

    // Stop button handler
    stopBtn.addEventListener('click', stopAgent);
});

// WebSocket functions
function connectWebSocket() {
    websocket = new WebSocket('ws://localhost:8000/ws');
    
    const statusEl = document.getElementById('connection-status');
    const statusText = document.getElementById('status-text');
    
    websocket.onopen = () => {
        statusEl.className = 'status-connected';
        statusText.textContent = 'Connected to server';
        runBtn.disabled = false;
    };
    
    websocket.onclose = () => {
        statusEl.className = 'status-disconnected';
        statusText.textContent = 'Disconnected';
        runBtn.disabled = true;
        stopBtn.disabled = true;
    };
    
    websocket.onerror = (error) => {
        console.error('WebSocket error:', error);
        statusEl.className = 'status-disconnected';
        statusText.textContent = 'Connection error';
    };
    
    websocket.onmessage = (event) => {
        const data = JSON.parse(event.data);
        updateUIWithResults(data);
    };
}

function runAgent() {
    if (!websocket || websocket.readyState !== WebSocket.OPEN) {
        alert('Please wait for connection to establish');
        return;
    }

    // Disable run button and enable stop button
    runBtn.disabled = true;
    stopBtn.disabled = false;

    // Clear previous results
    document.getElementById('final-result').textContent = '';
    document.getElementById('errors').textContent = '';
    document.getElementById('model-actions').textContent = '';
    document.getElementById('model-thoughts').textContent = '';

    // Prepare configuration
    const config = {
        task: document.getElementById('task-input').value,
        agentType: document.querySelector('input[name="agent-type"]:checked').value,
        maxSteps: document.getElementById('max-steps').value,
        maxActionsPerStep: document.getElementById('max-actions').value,
        useVision: document.getElementById('use-vision').checked,
        llmProvider: document.getElementById('llm-provider').value,
        llmModel: document.getElementById('llm-model').value,
        llmContextLength: document.getElementById('llm-context').value,
        llmTemperature: document.getElementById('llm-temp').value,
        llmBaseUrl: document.getElementById('llm-url').value,
        llmApiKey: document.getElementById('llm-key').value,
        useOwnBrowser: document.getElementById('use-own-browser').checked,
        keepBrowserOpen: document.getElementById('keep-browser-open').checked,
        headless: document.getElementById('headless').checked,
        disableSecurity: document.getElementById('disable-security').checked,
        enableRecording: document.getElementById('enable-recording').checked,
        windowWidth: document.getElementById('window-width').value,
        windowHeight: document.getElementById('window-height').value,
        recordingPath: document.getElementById('recording-path').value,
        additionalInfo: document.getElementById('additional-info').value
    };

    websocket.send(JSON.stringify(config));
}

function stopAgent() {
    if (websocket && websocket.readyState === WebSocket.OPEN) {
        websocket.send(JSON.stringify({ action: 'stop' }));
    }
    runBtn.disabled = false;
    stopBtn.disabled = true;
}

function updateUIWithResults(data) {
    if (data.finalResult) {
        document.getElementById('final-result').textContent = data.finalResult;
    }
    if (data.errors) {
        document.getElementById('errors').textContent = data.errors;
    }
    if (data.modelActions) {
        document.getElementById('model-actions').textContent = data.modelActions;
    }
    if (data.modelThoughts) {
        document.getElementById('model-thoughts').textContent = data.modelThoughts;
    }
    if (data.browserView) {
        document.getElementById('browser-view').innerHTML = data.browserView;
    }
    if (data.recordingGif) {
        document.getElementById('recording-gif').innerHTML = 
            `<img src="${data.recordingGif}" alt="Recording" style="max-width:100%">`;
    }

    // Re-enable run button when task completes
    runBtn.disabled = false;
    stopBtn.disabled = true;
}