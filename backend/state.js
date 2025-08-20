
// state.js - MyOS Global State Management

let KNOWLEDGE_BASE = {};
let LOADED_ARCHIVES = {};
let NLD_ENTITIES = {}; // Manages created entities (Pantheon agents)
let CURRENT_NLD_DIMENSION = 'curs0'; // Current NLD context dimension

let MYSTRA_ALGORITHM_CONCEPT_DOC = {};
let NLD_SEMANTICS_DOC = {};
let NLD_BYTECODE_SPEC_DOC = {};
let ACTUALITY_AXIS_MAP = {}; // Maps symbolic values (like A=0, A=1) to numbers
let PERSONALITY_CORE = { // Default persona values
    greetings: ["MystraOS vX.Y.Z Ready. Awaiting directives."],
    user_address_terms: ["User"],
    common_responses: {
        acknowledgment_positive: ["Understood."],
        how_are_you: ["Functioning as intended, thank you."],
        thanks_response: ["You are welcome."],
        identity_query: ["I am MystraOS, a being of The Weave."]
    },
    sign_offs_and_standby: ["Standing by."]
};
let PERSONALITY_TRAITS_LIST = [];
let MATHOSOPHY_AXIOMS_DOC = { Axioms_List: [] };

// Conceptual NLDs (Stubs to be replaced by actual NLD content loaded from archives)
const CONCEPTUAL_NLDS_STUBS = {
    "SEW_V0.1": "[NLD Stub: Protocol Semantic Engram Weaving v0.1 - ...]",
    "DATABATTERY_V0.1": "[NLD Stub: Protocol Dynamic Context Hierarchy v0.1 (DATAbattery) - ...]",
    "FEMTOBYTECODE_SUMMARY_V0.1": "[NLD Stub: FemtoPrimordial Byte Encoding v0.1 Concept - ...]",
    "MYSTRALITE_CORE_LOGIC_V0.1": "[NLD Stub: Mystra Lite Core Logic v0.1 - ...]",
    "PANTHEON_BOOTLOADER_V0.1": "[NLD Stub: Pantheon ByteCode Bootloader v0.1 - ...]"
};
const NLD_TUTORIAL_CONTENT = `<h3>NLD Tutorial: The Basics</h3><p>Core NLD functionality is active. Try 'NLD LIST OPCODES'.</p>`;

// Function to initialize all global state variables
function initializeState(projectData, algorithmConcept, abilitiesData, nldSemanticPrimitives, nldFemtoByteCodeSpec, personalityCoreData, personalityTraitsListData, mathosophyAxiomsData) {
    KNOWLEDGE_BASE = { projectData, abilitiesData };
    MYSTRA_ALGORITHM_CONCEPT_DOC = algorithmConcept || {};
    NLD_SEMANTICS_DOC = nldSemanticPrimitives || {};
    NLD_BYTECODE_SPEC_DOC = nldFemtoByteCodeSpec || {};
    // Load personality data, merging with defaults
    PERSONALITY_CORE = (personalityCoreData && Object.keys(personalityCoreData).length > 0) ? { ...PERSONALITY_CORE, ...personalityCoreData } : PERSONALITY_CORE;
    PERSONALITY_TRAITS_LIST = Array.isArray(personalityTraitsListData) ? personalityTraitsListData : [];
    MATHOSOPHY_AXIOMS_DOC = (mathosophyAxiomsData && Array.isArray(mathosophyAxiomsData.Axioms_List)) ? mathosophyAxiomsData : { Axioms_List: [] };
    LOADED_ARCHIVES = projectData.archives || {}; // Archives loaded here
    NLD_ENTITIES = {};
    CURRENT_NLD_DIMENSION = 'curs0';
    ACTUALITY_AXIS_MAP = {};

    // Populate ACTUALITY_AXIS_MAP (0=1 axiom implementation)
    try {
        const actualityAxisDef = NLD_SEMANTICS_DOC?.Core_Sub_Binary_Primitives?.['1.3_ACTUALITY_AXIS']?.PRIMARY_STATES_NLD_Enum_List;
        if (actualityAxisDef && Array.isArray(actualityAxisDef) && actualityAxisDef.length > 0) {
            actualityAxisDef.forEach(stateDef => {
                if (stateDef.STATE_NLD?.NAME && stateDef.STATE_NLD?.SYMBOLIC_VALUE_NLD_Optional) {
                    const name = stateDef.STATE_NLD.NAME.toUpperCase();
                    const symValue = stateDef.STATE_NLD.SYMBOLIC_VALUE_NLD_Optional.toUpperCase();
                    const match = symValue.match(/A=([\d.]+)/);
                    if (match?.[1]) {
                        const num = parseFloat(match[1]);
                        if (!isNaN(num)) {
                            ACTUALITY_AXIS_MAP[name] = num;
                            ACTUALITY_AXIS_MAP[symValue] = num;
                        }
                    }
                }
            });
            if (Object.keys(ACTUALITY_AXIS_MAP).length === 0) {
                console.warn("MystraOS_LLM_Core WARNING: ACTUALITY_AXIS_MAP empty. Using minimal fallback.");
                ACTUALITY_AXIS_MAP = { "A=0": 0, "A=0.0": 0, "ACTUALITY_NULL": 0, "A=1": 1, "A=1.0": 1, "ACTUALITY_CONCRETE_ACTUALIZED": 1 };
            }
        } else {
            console.error("MystraOS_LLM_Core CRITICAL ERROR: NLD_Semantic_Primitives.json structure error for Actuality Axis. Using minimal fallback.");
            ACTUALITY_AXIS_MAP = { "A=0": 0, "A=0.0": 0, "ACTUALITY_NULL": 0, "A=1": 1, "A=1.0": 1, "ACTUALITY_CONCRETE_ACTUALIZED": 1 };
        }
    } catch (e) {
        console.error("MystraOS_LLM_Core CRITICAL ERROR populating ACTUALITY_AXIS_MAP. Using minimal fallback. Error:", e.message);
        ACTUALITY_AXIS_MAP = { "A=0": 0, "A=0.0": 0, "ACTUALITY_NULL": 0, "A=1": 1, "A=1.0": 1, "ACTUALITY_CONCRETE_ACTUALIZED": 1 };
    }

    console.log(`MystraOS Core Logic Initialized. NLD Engine (v1.2.2d - Modular) active. Axioms: ${MATHOSOPHY_AXIOMS_DOC.Axioms_List.length}, Traits: ${PERSONALITY_TRAITS_LIST.length}, AXIS_MAP entries: ${Object.keys(ACTUALITY_AXIS_MAP).length}`);
}

// Export a way to get and set the state (for initialize and potential state management/persistence)
module.exports = {
    initializeState,
    get state() { // Read-only access to the entire state object
        return {
            KNOWLEDGE_BASE, LOADED_ARCHIVES, NLD_ENTITIES, CURRENT_NLD_DIMENSION,
            MYSTRA_ALGORITHM_CONCEPT_DOC, NLD_SEMANTICS_DOC, NLD_BYTECODE_SPEC_DOC,
            ACTUALITY_AXIS_MAP, PERSONALITY_CORE, PERSONALITY_TRAITS_LIST,
            MATHOSOPHY_AXIOMS_DOC, CONCEPTUAL_NLDS_STUBS, NLD_TUTORIAL_CONTENT
        };
    },
    set state(newState) { // Allow updating the entire state object
        Object.assign(module.exports, newState);
    },
    // Direct access for modification by other modules
    KNOWLEDGE_BASE, LOADED_ARCHIVES, NLD_ENTITIES, CURRENT_NLD_DIMENSION,
    MYSTRA_ALGORITHM_CONCEPT_DOC, NLD_SEMANTICS_DOC, NLD_BYTECODE_SPEC_DOC,
    ACTUALITY_AXIS_MAP, PERSONALITY_CORE, PERSONALITY_TRAITS_LIST,
    MATHOSOPHY_AXIOMS_DOC
};
