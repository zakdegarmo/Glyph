
// config.js - MyOS Global Configuration

// --- Google AI Gemini API Configuration ---
// ZAK: REPLACE THESE WITH YOUR ACTUAL KEY AND PROJECT NUMBER
const GEMINI_API_KEY = process.env.GEMINI_API_KEY || "AIzaSyArIxQryjb5bkqZWfXnNfqhhiztdmBrghw"; // Placeholder
const GEMINI_PROJECT_NUMBER = process.env.GEMINI_PROJECT_NUMBER || "944565004118"; // Placeholder

const GEMINI_API_ENDPOINT = `https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=${GEMINI_API_KEY}`;
// For more specific project-based endpoints (if needed for certain Gemini features):
// const GEMINI_API_PROJECT_ENDPOINT = `https://generativelanguage.googleapis.com/v1beta/projects/${GEMINI_PROJECT_NUMBER}/locations/us-central1/publishers/google/models/gemini-pro:generateContent?key=${GEMINI_API_KEY}`;

// --- Local LLM Configuration ---
const LOCAL_LLM_HOSTNAME = process.env.LOCAL_LLM_HOSTNAME || 'localhost';
const LOCAL_LLM_PORT = process.env.LOCAL_LLM_PORT || 8000;
const LOCAL_LLM_PATH = process.env.LOCAL_LLM_PATH || '/v1/chat/completions';
const LOCAL_LLM_MODEL_NAME = process.env.LOCAL_LLM_MODEL_NAME || "local-deepseek-model"; // Example

// --- System Constants ---
const NLD_ID_LENGTH = 4; // e.g., for PPPP, SSSS, TTTT
const NLD_TRINARY_STATE = "UNDIFFERENTIATED_POTENTIAL"; // Default conceptual state

module.exports = {
    GEMINI_API_KEY,
    GEMINI_PROJECT_NUMBER,
    GEMINI_API_ENDPOINT,
    LOCAL_LLM_HOSTNAME,
    LOCAL_LLM_PORT,
    LOCAL_LLM_PATH,
    LOCAL_LLM_MODEL_NAME,
    NLD_ID_LENGTH,
    NLD_TRINARY_STATE,
};
