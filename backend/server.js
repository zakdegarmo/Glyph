
const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');
const { initializeMystraCore, getMystraResponse } = require('./mystra_llm_core');

const app = express();
const PORT = 3001;

// --- Middleware ---
app.use(cors());
app.use(express.json());

// --- Data Loading ---
function loadJsonData(filePath) {
    try {
        const fullPath = path.join(__dirname, filePath);
        const fileContent = fs.readFileSync(fullPath, 'utf8');
        return JSON.parse(fileContent);
    } catch (error) {
        console.error(`Error loading JSON data from ${filePath}:`, error);
        // Return a default structure to avoid crashing the server on boot
        if (filePath.endsWith('List.json')) return [];
        if (filePath.includes('Axioms')) return { Axioms_List: [] };
        return {};
    }
}

console.log('[MyOS Server] Loading core data files...');
const projectData = loadJsonData('data/Project_Data.json');
const algorithmConcept = loadJsonData('data/Mystra_Algorithm_Concept.json');
const abilitiesData = loadJsonData('data/Mystra_Abilities.json');
const nldSemanticPrimitives = loadJsonData('data/NLD_Semantic_Primitives.json');
const nldFemtoByteCodeSpec = loadJsonData('data/NLD_FemtoByteCode_Spec.json');
const personalityCoreData = loadJsonData('data/Personality_Core.json');
const personalityTraitsListData = loadJsonData('data/Personality_Traits_List.json');
const mathosophyAxiomsData = loadJsonData('data/Mathosophy_Axioms.json');

// --- Initialize Mystra Core ---
console.log('[MyOS Server] Initializing Mystra Core Logic...');
initializeMystraCore(
    projectData,
    algorithmConcept,
    abilitiesData,
    nldSemanticPrimitives,
    nldFemtoByteCodeSpec,
    personalityCoreData,
    personalityTraitsListData,
    mathosophyAxiomsData
);
console.log('[MyOS Server] Mystra Core Initialized Successfully.');


// --- API Endpoint ---
app.post('/api/mystra', async (req, res) => {
    const { command } = req.body;
    if (typeof command !== 'string') {
        return res.status(400).json({ type: 'error', payload: 'Invalid request body, "command" must be a string.' });
    }

    console.log(`[MyOS Server] Received command: "${command}"`);
    try {
        const response = await getMystraResponse(command);
        console.log(`[MyOS Server] Sending response:`, response);
        res.json(response);
    } catch (error) {
        console.error(`[MyOS Server] Error processing command: "${command}"`, error);
        res.status(500).json({ type: 'error', payload: error.message || 'An internal server error occurred.' });
    }
});

// --- Start Server ---
app.listen(PORT, () => {
    console.log(`[MyOS Server] Backend server is live and listening on http://localhost:${PORT}`);
});
