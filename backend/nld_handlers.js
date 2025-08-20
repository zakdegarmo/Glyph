
// nld_handlers.js - MyOS NLD Command Processors

const state = require('./state'); // For accessing/modifying global state
const utils = require('./utils'); // For utility functions
const apiIntegrations = require('./api_integrations'); // For LLM queries
const archiveManager = require('./archive_manager'); // For archive queries
const { countNLDIdentifier } = require('./ontological_math'); // For ontological math


// --- NLD COMMAND HANDLERS ---

function handleNLDCreate(args) {
    if (args[0]?.toLowerCase() !== 'entity' || !args[1]) { return "[NLD Engine] ERROR: Usage: NLD CREATE ENTITY <id> WITH S=val, E=val, A=val [DIMENSION=val]"; }
    const id = args[1];
    if (state.NLD_ENTITIES[id]) { return `[NLD Engine] ERROR: Entity '${id}' exists.`; }
    
    let dim = state.CURRENT_NLD_DIMENSION;
    let s, e, a;
    const { mainArgs, params } = utils.parseNLDArgs(args.slice(2)); // Parse WITH parameters
    
    // Assume S, E, A are in params now, or passed directly in mainArgs (legacy support)
    // For simplicity, let's look at params.
    ({ s_val: s, e_val: e, a_val: a } = utils.parseSEAparams(Object.entries(params).map(([k,v]) => `${k}=${v}`), state.ACTUALITY_AXIS_MAP));

    if (params.dimension) { dim = params.dimension.toLowerCase(); }

    if (s === undefined || e === undefined || a === undefined || ![0, 1].includes(s) || ![0, 1].includes(e) || isNaN(a) || a < 0 || a > 1) {
        return `[NLD Engine] ERROR: Invalid S/E/A for '${id}'. S/E=0|1. A=name|0-1. Got S=${s},E=${e},A=${a}`;
    }
    state.NLD_ENTITIES[id] = { id, s_state: s, e_state: e, a_state: a, dimension: dim, created: new Date().toISOString() };
    return `[NLD Engine] Entity '${id}' created in dim '${dim}' (S=${s},E=${e},A=${a}).`;
}

function handleNLDSetState(args) {
    if (args.length < 2 || !args[0] || !args[1] || !args[1].includes('=')) { return "[NLD Engine] ERROR: Usage: NLD SET STATE <id> S|E|A=value"; }
    const id = args[0];
    if (!state.NLD_ENTITIES[id]) { return `[NLD Engine] ERROR: Entity '${id}' not found.`; }
    const { s_val: s, e_val: e, a_val: a } = utils.parseSEAparams([args[1]], state.ACTUALITY_AXIS_MAP);
    let u = false, c = [];
    if (s !== undefined) { if (![0, 1].includes(s)) return `[NLD Engine] ERROR: Invalid S for '${id}'.`; state.NLD_ENTITIES[id].s_state = s; c.push(`S=${s}`); u = true; }
    if (e !== undefined) { if (![0, 1].includes(e)) return `[NLD Engine] ERROR: Invalid E for '${id}'.`; state.NLD_ENTITIES[id].e_state = e; c.push(`E=${e}`); u = true; }
    if (a !== undefined) { if (isNaN(a) || a < 0 || a > 1) return `[NLD Engine] ERROR: Invalid A for '${id}'. Got: ${a}`; state.NLD_ENTITIES[id].a_state = a; c.push(`A=${a}`); u = true; }
    if (u) { return `[NLD Engine] Entity '${id}' updated: ${c.join(', ')}.`; }
    else { return `[NLD Engine] ERROR: No valid S,E,A param for SET STATE on '${id}'. Input: ${args[1]}`; }
}

function handleNLDQueryState(args) {
    if (!args[0]) { return "[NLD Engine] ERROR: Usage: NLD QUERY STATE <id>"; }
    const id = args[0];
    if (!state.NLD_ENTITIES[id]) { return `[NLD Engine] Entity '${id}' not found.`; }
    const ent = state.NLD_ENTITIES[id];
    return `[NLD Engine] State of '${ent.id}': Dim='${ent.dimension}', S=${ent.s_state}, E=${ent.e_state}, A=${ent.a_state}`;
}

function handleNLDSetDimension(args) {
    if (!args[0]) { return "[NLD Engine] ERROR: Usage: NLD SET DIMENSION <level>"; }
    state.CURRENT_NLD_DIMENSION = args[0].toLowerCase();
    return `[NLD Engine] NLD context dimension set to: ${state.CURRENT_NLD_DIMENSION}`;
}

function handleNLDGetDimension() {
    return `[NLD Engine] Current NLD context dimension is: ${state.CURRENT_NLD_DIMENSION}`;
}

function handleNLDExpand(args) {
    if (args.length < 2 || !args[0] || !args[1] || !args[1].toLowerCase().startsWith('perspective=')) { return "[NLD Engine] ERROR: Usage: NLD EXPAND <id> PERSPECTIVE=value"; }
    const id = args[0];
    const p = args[1].substring(args[1].indexOf('=') + 1).trim();
    if (!state.NLD_ENTITIES[id]) { return `[NLD Engine] ERROR: Entity '${id}' not found.`; }
    return `[NLD Engine] EXPAND for '${id}' perspective '${p}' recognized. Logic pending.`;
}

function findOpcodeInSpec(mnemonicToFind) {
    const specSection3 = state.NLD_BYTECODE_SPEC_DOC?.Section_3_Byte_Opcodes;
    if (!specSection3 || typeof specSection3 !== 'object') { return null; }
    const uppercaseMnemonic = mnemonicToFind.toUpperCase();
    const opcodeArrayKeys = ["Core_NLD_State_Opcodes", "NLD_Logic_Gate_Opcodes", "NLD_Modal_Logic_Opcodes", "New_Conceptual_NLD_Opcodes", "Example_NLD_Byte_Opcodes"];
    for (const key of opcodeArrayKeys) {
        const opcodeArray = specSection3[key];
        if (Array.isArray(opcodeArray)) {
            const foundOp = opcodeArray.find(op => op.NLD_OPCODE?.MNEMONIC_NLD?.toUpperCase() === uppercaseMnemonic);
            if (foundOp) return foundOp.NLD_OPCODE;
        }
    }
    if (Array.isArray(specSection3)) {
        const foundOp = specSection3.find(op => op.NLD_OPCODE?.MNEMONIC_NLD?.toUpperCase() === uppercaseMnemonic);
        if (foundOp) return foundOp.NLD_OPCODE;
    }
    return null;
}

function handleNLDListOpcodes() {
    const specSection3 = state.NLD_BYTECODE_SPEC_DOC?.Section_3_Byte_Opcodes;
    if (!specSection3 || typeof specSection3 !== 'object' || Object.keys(specSection3).length === 0) { return "[NLD Engine] NLD_FemtoByteCode_Spec.json error: Section_3_Byte_Opcodes missing, not an object, or empty."; }
    let list = "[NLD Engine] Known NLD Opcodes:\n";
    let count = 0;
    const opcodeArrayKeys = ["Core_NLD_State_Opcodes", "NLD_Logic_Gate_Opcodes", "NLD_Modal_Logic_Opcodes", "New_Conceptual_NLD_Opcodes", "Example_NLD_Byte_Opcodes"];
    opcodeArrayKeys.forEach(key => {
        const opcodeArray = specSection3[key];
        if (Array.isArray(opcodeArray)) {
            opcodeArray.forEach(op => { if (op.NLD_OPCODE?.MNEMONIC_NLD) { list += `- ${op.NLD_OPCODE.MNEMONIC_NLD}\n`; count++; } });
        }
    });
    if (Array.isArray(specSection3) && count === 0) {
        specSection3.forEach(op => { if (op.NLD_OPCODE?.MNEMONIC_NLD) { list += `- ${op.NLD_OPCODE.MNEMONIC_NLD}\n`; count++; } });
    }
    return count > 0 ? list : "[NLD Engine] No opcodes found in NLD_FemtoByteCode_Spec.json arrays.";
}

function handleNLDDescribeOpcode(args) {
    if (!args[0]) return "[NLD Engine] ERROR: Usage: NLD DESCRIBE OPCODE <mnemonic>";
    const m = args[0].toUpperCase();
    const f = findOpcodeInSpec(m);
    if (f) { return `[NLD Engine] Opcode ${f.MNEMONIC_NLD}:\n Params: ${f.PARAMS_NLD || 'N/A'}\n Description: ${f.DESCRIPTION_NLD || 'N/A'}`; }
    return `[NLD Engine] Opcode '${m}' not found.`;
}

function handleNLDDescribePrimitive(args) {
    if (!args[0]) return "[NLD Engine] ERROR: Usage: NLD DESCRIBE PRIMITIVE <name>";
    const pN = args[0].toUpperCase();
    const ps = state.NLD_SEMANTICS_DOC?.Core_Sub_Binary_Primitives;
    if (!ps) { return "[NLD Engine] Semantic_Primitives.json error."; }
    let d = `[NLD Engine] Primitive '${pN}' not found.`;
    let pk;
    if (pN === 'SELF_CONCEPT') pk = '1.1_SELF_CONCEPT';
    else if (pN === 'EXIST_PROPERTY') pk = '1.2_EXIST_PROPERTY';
    else if (pN === 'ACTUALITY_AXIS') pk = '1.3_ACTUALITY_AXIS';
    if (pk && ps[pk]) {
        const pD = ps[pk];
        if (pN === 'ACTUALITY_AXIS') {
            if (pD.DEFINE_NLD_SUB_PRIMITIVE && pD.PRIMARY_STATES_NLD_Enum_List) {
                d = `[NLD Engine] ${pD.DEFINE_NLD_SUB_PRIMITIVE.PRIMITIVE_NAME}: ${pD.DESCRIPTION_NLD}\n Primary States:\n`;
                pD.PRIMARY_STATES_NLD_Enum_List.forEach(s => { if (s.STATE_NLD) d += ` - ${s.STATE_NLD.NAME} (${s.STATE_NLD.SYMBOLIC_VALUE_NLD_Optional}): ${s.STATE_NLD.VALUE_CONCEPT_NLD}\n`; });
            }
        } else { if (pD.DEFINE_NLD_SUB_PRIMITIVE) d = `[NLD Engine] ${pD.DEFINE_NLD_SUB_PRIMITIVE.PRIMITIVE_NAME}: ${pD.Details}`; }
    }
    return d;
}

async function handleNLDLlmQuery(args) {
    const prompt = args.join(" ");
    if (!prompt || prompt.trim() === "") { return "[Mystra_LLM_Interface] NLD LLM_QUERY requires a prompt. Example: NLD LLM_QUERY Tell me about black holes."; }
    try {
        const systemMessage = "You are a helpful AI assistant. Provide a concise and informative answer to the user's query.";
        const llmResponse = await apiIntegrations.queryLocalLLM(prompt, systemMessage);
        return `[Mystra_Oracle_Response] ${llmResponse}`;
    } catch (error) {
        console.error("Error querying local LLM from handleNLDLlmQuery:", error);
        return `[Mystra_LLM_Interface_ERROR] Could not get response from Local LLM: ${error.message}`;
    }
}

async function handleNLDGaiQuery(args) {
    const prompt = args.join(" ");
    if (!prompt || prompt.trim() === "") {
        return "[Mystra_GAI_Interface] NLD GAI_QUERY requires a prompt.";
    }
    const systemMessage = "You are a powerful and helpful AI assistant connected via the Google AI Gemini API.";
    try {
        const gaiResponse = await apiIntegrations.queryGoogleGeminiAPI(prompt, systemMessage);
        return `[Mystra_GoogleAI_Response] ${gaiResponse}`;
    } catch (error) {
        console.error("Error querying Google AI API from handleNLDGaiQuery:", error);
        return `[Mystra_GAI_Interface_ERROR] Could not get response from Google AI API: ${error.message}`;
    }
}

// Consolidate all NLD handlers into a single map for cleaner routing
const nldCommandHandlers = {
    'CREATE': handleNLDCreate,
    'SET': {
        'STATE': handleNLDSetState,
        'DIMENSION': handleNLDSetDimension
    },
    'QUERY': {
        'STATE': handleNLDQueryState,
        'ENGRAM': archiveManager.handleNLDShowArchive // Renamed SHOW ARCHIVE to QUERY ENGRAM
    },
    'GET': {
        'DIMENSION': handleNLDGetDimension
    },
    'EXPAND': handleNLDExpand,
    'LIST': {
        'OPCODES': handleNLDListOpcodes,
        'ARCHIVES': archiveManager.handleNLDListArchives,
        'AXIOMS': () => { // Direct access to state.MATHOSOPHY_AXIOMS_DOC
            let axiomStr = "[MystraOS Axioms]\n";
            if (state.MATHOSOPHY_AXIOMS_DOC && state.MATHOSOPHY_AXIOMS_DOC.Axioms_List && state.MATHOSOPHY_AXIOMS_DOC.Axioms_List.length > 0) {
                state.MATHOSOPHY_AXIOMS_DOC.Axioms_List.forEach(ax => { axiomStr += `- ${ax.Axiom_ID} (${ax.NLD_Representation}): ${ax.Name}\n`; });
            } else { axiomStr += "No axioms loaded or defined.\n"; }
            return axiomStr;
        },
        'SEMANTICS': () => { // Direct access to state.NLD_SEMANTICS_DOC
            let semStr = "[MystraOS Semantic Primitives]\n";
            const ps = state.NLD_SEMANTICS_DOC?.Core_Sub_Binary_Primitives;
            if (ps) {
                semStr += `SELF_CONCEPT (S): ${ps['1.1_SELF_CONCEPT']?.Details || 'N/A'}\n`;
                semStr += `EXIST_PROPERTY (E): ${ps['1.2_EXIST_PROPERTY']?.Details || 'N/A'}\n`;
                const actualityAxis = ps['1.3_ACTUALITY_AXIS'];
                if (actualityAxis) {
                    semStr += `ACTUALITY_AXIS (A): ${actualityAxis.DESCRIPTION_NLD}\n Primary States:\n`;
                    actualityAxis.PRIMARY_STATES_NLD_Enum_List.forEach(s => { if (s.STATE_NLD) semStr += ` - ${s.STATE_NLD.NAME} (${s.STATE_NLD.SYMBOLIC_VALUE_NLD_Optional}): ${s.STATE_NLD.VALUE_CONCEPT_NLD}\n`; });
                }
            } else { semStr += "No semantic primitives loaded.\n"; }
            return semStr;
        },
        'TRAITS': () => { // Direct access to state.PERSONALITY_TRAITS_LIST
            let traitStr = "[MystraOS Personality Traits]\n";
            if (state.PERSONALITY_TRAITS_LIST && state.PERSONALITY_TRAITS_LIST.length > 0) { state.PERSONALITY_TRAITS_LIST.forEach(t => traitStr += `- ${t}\n`); } else { traitStr += "No personality traits loaded.\n"; }
            return traitStr;
        }
    },
    'DESCRIBE': {
        'OPCODE': handleNLDDescribeOpcode,
        'PRIMITIVE': handleNLDDescribePrimitive
    },
    'EXTRACT': {
        'PERSONA': archiveManager.handleNLDExtractPersona // Use from archiveManager
    },
    'SHOW': { // Consolidate SHOW ARCHIVE into QUERY ENGRAM, remove this if all replaced
        'ARCHIVE': archiveManager.handleNLDShowArchive,
        'CONCEPTUAL_NLD': archiveManager.handleNLDShowConceptualNLD // Or move to specific NLD management module
    },
    'SAVE_APP_STATE': appStateManager.handleNLDSaveAppState, 
    'LOAD_APP_STATE': appStateManager.handleNLDLoadAppState,
    'NLD_INTERNAL_PROCESS_ARCHIVE_FOR_PERSONA': archiveManager.handleNLDInternalProcessArchiveForPersona,
    'LLM_QUERY': handleNLDLlmQuery,
    'GAI_QUERY': handleNLDGaiQuery,
    // --- NEW: Add the ONTOLOGY_BOOTSTRAP command here ---
    'ONTOLOGY_BOOTSTRAP': async () => {
        try {
            await initialBootLogic.initializeOntologicalSelf();
            const nConceptVal = state.n_concept ? `n=${state.n_concept.value} (${state.n_concept.cogito})` : 'N/A';
            const selfActualizedVal = state.self_actualized_state !== undefined ? `Self=${state.self_actualized_state}` : 'N/A';
            return `[MyOS Genesis] Ontology Bootstrap Complete. Key states: ${nConceptVal}, ${selfActualizedVal}. Axioms Actualized.`;
        } catch (e) {
            return `[MyOS Genesis] CRITICAL ERROR during Ontology Bootstrap: ${e.message}`;
        }
    },
    // --- END NEW COMMAND ---
};

// Export the handlers for Mystra's router
module.exports = nldCommandHandlers;
