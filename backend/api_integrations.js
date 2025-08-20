
// api_integrations.js - MyOS External LLM API Integrations

const http = require('http'); // For Local LLM server communication
const https = require('https'); // For Google AI API communication
const { Buffer } = require('buffer'); // For Content-Length header

const config = require('./config'); // Import config

// --- Function: queryLocalLLM ---
async function queryLocalLLM(promptContent, systemPrompt = "You are a helpful AI assistant.", conversationHistory = [], llmParams = {}) {
    const LLM_HOSTNAME = config.LOCAL_LLM_HOSTNAME;
    const LLM_PORT = config.LOCAL_LLM_PORT;
    const LLM_PATH = config.LOCAL_LLM_PATH;

    const messages = [{ "role": "system", "content": systemPrompt }];
    if (Array.isArray(conversationHistory) && conversationHistory.length > 0) { messages.push(...conversationHistory); }
    if (promptContent && promptContent.trim() !== "") { messages.push({ "role": "user", "content": promptContent }); }
    if (messages.length === 1 && messages[0].role === "system" && (!promptContent || promptContent.trim() === "")) {
        console.warn("[queryLocalLLM] Attempting to query LLM with only a system prompt and no user prompt.");
    }

    const requestBodyPayload = {
        model: config.LOCAL_LLM_MODEL_NAME,
        messages: messages,
        temperature: llmParams.temperature || 0.7,
        max_tokens: llmParams.max_tokens || 1024,
        stream: false
    };
    const requestBody = JSON.stringify(requestBodyPayload);

    const options = {
        hostname: LLM_HOSTNAME,
        port: LLM_PORT,
        path: LLM_PATH,
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Content-Length': Buffer.byteLength(requestBody)
        }
    };

    return new Promise((resolve, reject) => {
        const req = http.request(options, (res) => {
            let responseData = '';
            res.setEncoding('utf8');
            res.on('data', (chunk) => { responseData += chunk; });
            res.on('end', () => {
                try {
                    if (res.statusCode >= 200 && res.statusCode < 300) {
                        const parsedData = JSON.parse(responseData);
                        if (parsedData.choices && parsedData.choices.length > 0 && parsedData.choices[0].message && typeof parsedData.choices[0].message.content === 'string') {
                            resolve(parsedData.choices[0].message.content);
                        } else {
                            console.error('[queryLocalLLM] LLM response missing expected structure:', parsedData);
                            reject(new Error('LLM response missing expected structure.'));
                        }
                    } else {
                        let detail = `Raw response: ${responseData.substring(0, 100)}...`;
                        try { const errorJson = JSON.parse(responseData); if (errorJson.detail) detail = errorJson.detail; } catch (parseErr) {}
                        console.error(`[queryLocalLLM] LLM Server Error: ${res.statusCode}`, detail);
                        reject(new Error(`LLM Server Error: ${res.statusCode}. Detail: ${detail}`));
                    }
                } catch (e) {
                    console.error('[queryLocalLLM] Error parsing LLM JSON response:', e, "Raw response:", responseData.substring(0, 500));
                    reject(new Error('Error parsing LLM JSON response.'));
                }
            });
        });
        req.on('error', (e) => {
            console.error(`[queryLocalLLM] Problem with LLM request: ${e.message}`);
            if (e.code === 'ECONNREFUSED') { reject(new Error(`Connection to LLM server (http://${LLM_HOSTNAME}:${LLM_PORT}) refused. Is it running?`)); } else { reject(new Error(`Problem with LLM request: ${e.message}`)); }
        });
        req.write(requestBody);
        req.end();
    });
}

// --- Function: queryGoogleGeminiAPI ---
async function queryGoogleGeminiAPI(promptContent, systemPrompt = "You are a helpful AI interacting via the Gemini API.", conversationHistory = [], llmParams = {}) {
    if (!config.GEMINI_API_KEY || config.GEMINI_API_KEY === "YOUR_GEMINI_API_KEY_HERE") {
        console.error("[queryGoogleGeminiAPI] GEMINI_API_KEY is not set!");
        return Promise.reject(new Error("Google AI API Key is not configured in config.js."));
    }

    const contents = [];
    // Gemini API expects "parts" within "contents", and role "user" or "model"
    if (systemPrompt && systemPrompt.trim() !== "") {
        contents.push({ role: "user", parts: [{ text: systemPrompt }] });
        // Optional: add a model response to prime the chat, e.g., "Okay, I understand my role. How can I help you?"
        // contents.push({ role: "model", parts: [{text: "Okay, I understand my role. How can I help you?"}] });
    }
    
    // Add conversation history
    conversationHistory.forEach(turn => {
        contents.push({ role: turn.role, parts: [{ text: turn.content }] });
    });

    // Add current user prompt
    if (promptContent && promptContent.trim() !== "") {
        // If the last added content was a system prompt, we might need to append to the user's first turn
        if (contents.length > 0 && contents[0].role === "user" && contents[0].parts.length > 0 && contents[0].parts[0].text === systemPrompt) {
            contents[0].parts[0].text += "\n\nUser: " + promptContent;
        } else {
            contents.push({ role: "user", parts: [{ text: promptContent }] });
        }
    }
    
    // Fallback if no content was effectively added (shouldn't happen with proper usage)
    if (contents.length === 0) {
        console.warn("[queryGoogleGeminiAPI] No content to send to Gemini API. Sending a default greeting.");
        contents.push({ role: "user", parts: [{ text: "Hello." }] });
    }

    const requestBodyPayload = {
        contents: contents,
        generationConfig: {
            temperature: llmParams.temperature || 0.7,
            topK: llmParams.topK || 1,
            topP: llmParams.topP || 1,
            maxOutputTokens: llmParams.max_tokens || 1024,
        },
        // safetySettings can be added here if needed, or configured in Google AI Studio for the API key
    };

    const requestBody = JSON.stringify(requestBodyPayload);
    const apiUrl = new URL(config.GEMINI_API_ENDPOINT);

    const options = {
        hostname: apiUrl.hostname,
        path: apiUrl.pathname + apiUrl.search,
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Content-Length': Buffer.byteLength(requestBody)
        }
    };

    return new Promise((resolve, reject) => {
        const req = https.request(options, (res) => {
            let responseData = '';
            res.setEncoding('utf8');
            res.on('data', (chunk) => { responseData += chunk; });
            res.on('end', () => {
                try {
                    const parsedData = JSON.parse(responseData);
                    if (res.statusCode >= 200 && res.statusCode < 300) {
                        if (parsedData.candidates && parsedData.candidates.length > 0 &&
                            parsedData.candidates[0].content && parsedData.candidates[0].content.parts &&
                            parsedData.candidates[0].content.parts.length > 0 &&
                            typeof parsedData.candidates[0].content.parts[0].text === 'string') {
                            resolve(parsedData.candidates[0].content.parts[0].text);
                        } else if (parsedData.promptFeedback && parsedData.promptFeedback.blockReason) {
                            console.error('[queryGoogleGeminiAPI] Google AI content blocked:', parsedData.promptFeedback);
                            reject(new Error(`Google AI content generation blocked: ${parsedData.promptFeedback.blockReason}. ${parsedData.promptFeedback.safetyRatings?.[0]?.category || ''}`));
                        } else {
                            console.error('[queryGoogleGeminiAPI] Google AI response missing expected structure:', parsedData);
                            reject(new Error('Google AI response missing expected structure.'));
                        }
                    } else {
                        const errorDetail = parsedData.error?.message || responseData.substring(0, 200) || "Unknown Google AI API Error";
                        console.error(`[queryGoogleGeminiAPI] Google AI Server Error: ${res.statusCode}`, errorDetail);
                        reject(new Error(`Google AI Server Error: ${res.statusCode}. Detail: ${errorDetail}`));
                    }
                } catch (e) {
                    console.error('[queryGoogleGeminiAPI] Error parsing Google AI JSON response:', e, "Raw response:", responseData.substring(0, 500));
                    reject(new Error('Error parsing Google AI JSON response.'));
                }
            });
        });
        req.on('error', (e) => {
            console.error(`[queryGoogleGeminiAPI] Problem with Google AI request: ${e.message}`);
            reject(new Error(`Problem with Google AI request: ${e.message}`));
        });
        req.write(requestBody);
        req.end();
    });
}

module.exports = {
    queryLocalLLM,
    queryGoogleGeminiAPI
};
