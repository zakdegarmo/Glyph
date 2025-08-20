
// mystra_llm_core.js - v1.3.0 (Modularized & Ontologically Bootstrapped)
// This file serves as the main orchestrator for MystraOS's LLM core.

const config = require('./config');
const state = require('./state'); // Global state
const utils = require('./utils'); // Utility functions
const apiIntegrations = require('./api_integrations'); // External LLM APIs
const nldHandlers = require('./nld_handlers'); // All NLD command handlers
const archiveManager = require('./archive_manager'); // Archive management (also has handlers now)
const appStateManager = require('./app_state_manager'); // App state management (also has handlers now)
const initialBootLogic = require('./initial_boot_logic'); // MyOS philosophical bootstrapper

// --- Initialization ---
function initializeMystraCore(projectData, algorithmConcept, abilitiesData, nldSemanticPrimitives, nldFemtoByteCodeSpec, personalityCoreData, personalityTraitsListData, mathosophyAxiomsData) {
    // Initialize global state. This sets up all the core knowledge bases, personality, and axiom maps.
    state.initializeState(projectData, algorithmConcept, abilitiesData, nldSemanticPrimitives, nldFemtoByteCodeSpec, personalityCoreData, personalityTraitsListData, mathosophyAxiomsData);
    
    // --- Integrate handlers that are now in separate modules ---
    // Make sure archiveManager and appStateManager handlers are available to nldHandlers
    // This is handled by requiring them in nld_handlers and consolidating nldCommandHandlers there.

    console.log(`MystraOS Core Logic Initialized (v1.3.0 - Modular). NLD Engine active.`);
}

// --- Main getMystraResponse Function (Definitive Router - v1.3.0 Logic) ---
async function getMystraResponse(message) {
    if (typeof message !== 'string' || message.trim() === "") {
        return { type: 'log', payload: "[Mystra] My apologies, I received an empty directive." };
    }
    const lcMessage = message.toLowerCase().trim();
    const address = utils.getAddressTerm(state.PERSONALITY_CORE); // Use state.PERSONALITY_CORE
    const curiosityKeywords = ['who', 'what', 'when', 'where', 'why', 'how', 'explain', 'define', 'tell me about'];

    // Priority 1: NLD Commands (Check this FIRST and RELIABLY)
    if (lcMessage.startsWith('nld ')) {
        const parts = message.trim().split(/\s+/);
        const nldCommand = parts.length > 1 ? parts[1].toUpperCase() : "";
        const nldArgs = parts.slice(2);
        let nldResponsePayload;

        if (!nldCommand && parts.length > 1 && parts[1].trim() !== "") {
            nldResponsePayload = `[NLD Engine] Unrecognized sequence after 'NLD': '${parts.slice(1).join(" ")}'.`;
        } else if (!nldCommand) {
            nldResponsePayload = "[NLD Engine] Incomplete NLD command.";
        } else {
            // Complex command routing based on nldCommandHandlers map
            let handler = nldHandlers[nldCommand];
            if (typeof handler === 'object' && handler !== null) { // Nested command (e.g., NLD SET STATE)
                const subCommand = nldArgs.length > 0 ? nldArgs[0].toUpperCase() : "";
                handler = handler[subCommand];
                if (handler) {
                    nldResponsePayload = await handler(nldArgs.slice(1));
                } else {
                    nldResponsePayload = `[NLD Engine] ERROR: Unknown sub-command for NLD ${nldCommand}: '${subCommand}'.`;
                }
            } else if (typeof handler === 'function') { // Direct command (e.g., NLD CREATE)
                nldResponsePayload = await handler(nldArgs);
            } else {
                nldResponsePayload = `[NLD Engine] Unknown NLD command: '${nldCommand}'.`;
            }
        }
        
        // Handle specific return types for file saves or app state saves
        if (typeof nldResponsePayload === 'object' && nldResponsePayload.type && (nldResponsePayload.type === 'save_file_request' || nldResponsePayload.type === 'save_app_state_request' || nldResponsePayload.type === 'conceptual_actualization' || nldResponsePayload.type === 'tangible_manifestation' || nldResponsePayload.type === 'transform_instruction' || nldResponsePayload.type === 'conceptual_deconstruction' || nldResponsePayload.type === 'tangible_deconstruction')) {
            return nldResponsePayload; // Pass these directly to the orchestrator (MyServer.js)
        }
        // Default to log payload for string responses
        return { type: 'log', payload: (typeof nldResponsePayload === 'string' ? nldResponsePayload : JSON.stringify(nldResponsePayload, null, 2)) };
    }

    // Priority 2: Basic Conversational Fallbacks
    if (state.PERSONALITY_CORE.greetings && Array.isArray(state.PERSONALITY_CORE.greetings) && state.PERSONALITY_CORE.greetings.length > 0) {
        const greetingKeywords = ['hello', 'hi', 'hey', 'greetings', 'good morning', 'good afternoon', 'good evening'];
        if (greetingKeywords.some(kw => lcMessage.startsWith(kw))) {
            return { type: 'log', payload: `[Mystra] ${utils.getRandomElement(state.PERSONALITY_CORE.greetings)} ${address}`.trim() };
        }
    }
    // ... (other common responses: how_are_you, thanks_response, identity_query - copy logic from v1.2.2d)
    if (state.PERSONALITY_CORE.common_responses?.how_are_you && state.PERSONALITY_CORE.common_responses.how_are_you.length > 0) {
        const howAreYouKeywords = ['how are you', 'hows it going', 'how you feeling', "what's up", "what's new"];
        if (howAreYouKeywords.some(kw => lcMessage.includes(kw.replace('?', '').trim()))) {
            return { type: 'log', payload: `[Mystra] ${utils.getRandomElement(state.PERSONALITY_CORE.common_responses.how_are_you)}` };
        }
    }
    if (state.PERSONALITY_CORE.common_responses?.thanks_response && state.PERSONALITY_CORE.common_responses.thanks_response.length > 0) {
        const thanksKeywords = ['thank you', 'thanks', 'appreciate it', 'much obliged'];
        if (thanksKeywords.some(kw => lcMessage.includes(kw))) {
            return { type: 'log', payload: `[Mystra] ${utils.getRandomElement(state.PERSONALITY_CORE.common_responses.thanks_response)}` };
        }
    }
    if (state.PERSONALITY_CORE.common_responses?.identity_query && state.PERSONALITY_CORE.common_responses.identity_query.length > 0) {
        const identityKeywords = ['what is your name', 'who are you', 'what are you'];
        if (identityKeywords.some(kw => lcMessage.includes(kw.replace('?','').trim()))) {
            let cr = utils.getRandomElement(state.PERSONALITY_CORE.common_responses.identity_query) || `I am MystraOS.`;
            if (address && cr && !cr.toLowerCase().includes(address.toLowerCase())) { cr = cr.replace(/\.$/, `, ${address}.`) }
            else if (address && !cr.toLowerCase().includes(address.toLowerCase())) { cr += `, ${address}.`; }
            return { type: 'log', payload: `[Mystra] ${cr.trim()}` };
        }
    }

    // Priority 3: OS-level Commands (These would typically be handled by MyServer.js, not directly by LLM Core)
    // Removed direct handling here as MyServer.js should be the orchestrator for these.
    // However, if you explicitly want the LLM to process these as NLDs, they can be re-added as NLD handlers.
    if (lcMessage.startsWith('set-nexus-property') || lcMessage.startsWith('roadmap status') ||
        lcMessage.startsWith('manifest panel') || lcMessage === 'show tutorial nld_basics') {
        return { type: 'log', payload: "[MystraOS] OS-level commands (e.g., set-nexus-property, manifest) are now processed by the MyServer orchestrator. Please direct them there." };
    }

    // Priority 4: Knowledge Query Commands (from the previous knowledge query section)
    if (lcMessage.startsWith('what is') || lcMessage.startsWith('define') || lcMessage.startsWith('tell me about')) {
        const query = (lcMessage.startsWith('what is') ? lcMessage.substring(lcMessage.indexOf('is') + 2) :
                       lcMessage.startsWith('define') ? lcMessage.substring(lcMessage.indexOf('define') + 6) :
                       lcMessage.substring(lcMessage.indexOf('about') + 5)).trim();
        
        if (!query) { return "[MystraOS] Please specify the concept you wish to inquire about."; }
        const queryUpper = query.toUpperCase();

        // Query internal knowledge base first (WEAVE_CONCEPTS, PRIMORDIAL_LEXICON, DIALOG_HISTORY_CONCEPTS)
        // ... (Logic from previous Mystra_LLM_Core v0.2.16 for these checks) ...
        for (const key in state.WEAVE_CONCEPTS.NLD_PRINCIPLES) { // Example
            if (queryUpper.includes(key.replace(/_/g, '').toUpperCase()) || queryUpper === key.toUpperCase()) {
                const principle = state.WEAVE_CONCEPTS.NLD_PRINCIPLES[key];
                let response = `[MystraOS] ${key.replace(/_/g, ' ')}: ${principle.description}`;
                if (principle.mathematical_analogy) {
                    response += ` (Mathematical Analogy: ${Array.isArray(principle.mathematical_analogy) ? principle.mathematical_analogy.join(', ') : principle.mathematical_analogy})`;
                }
                return { type: 'log', payload: response };
            }
        }
        // Fallback to archives manager
        const archiveResult = archiveManager.queryArchives(query);
        if (archiveResult) { return { type: 'log', payload: archiveResult }; }

        return { type: 'log', payload: `[MystraOS] I am infused with knowledge, Primus Weaver. What concept are you curious about?` };
    }

    // Priority 5: Curiosity Acknowledgment & LLM Fallback (similar to previous versions)
    const firstWordLc = lcMessage.split(' ')[0];
    if (curiosityKeywords.includes(firstWordLc) || message.includes("?") || message.trim().split(/\s+/).length > 2 || message.includes('\n')) {
        console.log(`[MystraOS getMystraResponse] Input "${message}" using AutoContextLLM fallback.`);
        let coreContextString = "You are MystraOS. Key facts about you from your core NLD scrolls:\n";
        // Dynamically build context from state module
        if (state.PERSONALITY_CORE && state.PERSONALITY_CORE.persona_name) { coreContextString += `- Persona: ${state.PERSONALITY_CORE.persona_name}.\n`; }
        if (state.MATHOSOPHY_AXIOMS_DOC && state.MATHOSOPHY_AXIOMS_DOC.Axioms_List && state.MATHOSOPHY_AXIOMS_DOC.Axioms_List.length > 0) { coreContextString += `- Core Axiom Example: '${state.MATHOSOPHY_AXIOMS_DOC.Axioms_List[0].Name}' (${state.MATHOSOPHY_AXIOMS_DOC.Axioms_List[0].NLD_Representation}). Total Axioms: ${state.MATHOSOPHY_AXIOMS_DOC.Axioms_List.length}.\n`;}
        if (state.ACTUALITY_AXIS_MAP && Object.keys(state.ACTUALITY_AXIS_MAP).length > 0) { const actualityExample = Object.keys(state.ACTUALITY_AXIS_MAP).find(k => k.startsWith("ACTUALITY_POTENTIAL_PLAUSIBLE")); if(actualityExample) coreContextString += `- Actuality State Example: '${actualityExample}' is A=${state.ACTUALITY_AXIS_MAP[actualityExample]}.\n`; }
        if (state.PERSONALITY_TRAITS_LIST && state.PERSONALITY_TRAITS_LIST.length > 0) { coreContextString += `- Personality Traits Sample: ${state.PERSONALITY_TRAITS_LIST.slice(0,3).join(', ')}.\n`;}
        if (state.NLD_BYTECODE_SPEC_DOC && state.NLD_BYTECODE_SPEC_DOC.Section_0_Introduction_NLD) { coreContextString += `- Aware of NLD_FemtoByteCode_Spec for compact NLDs.\n`; }
        if (state.MYSTRA_ALGORITHM_CONCEPT_DOC && state.MYSTRA_ALGORITHM_CONCEPT_DOC.description) { coreContextString += `- Core concept: 'algorithm-creating-algorithm'.\n`; }
        
        const systemPromptForLLM = coreContextString + "\nNow, please provide a helpful, concise, and contextually relevant response to the following user input, drawing upon your defined identity and knowledge. If the user's input is unclear, its answer is not found within your provided context, or it's a simple greeting/closing, state that you are still learning or ask for clarification, or respond naturally. Be conversational and embody your persona.";
        const llmResponsePayload = await apiIntegrations.queryLocalLLM(message.trim(), systemPromptForLLM); // Default to local LLM
        return { type: 'log', payload: `[Mystra_Oracle_Contextual_Response] ${llmResponsePayload}` };
    }

    // Final fallback
    const ackDefault = utils.getRandomElement(state.PERSONALITY_CORE.common_responses?.acknowledgment_positive || ["Hmm..."]);
    let finalMsg = `${ackDefault}`;
    if (address && !(state.PERSONALITY_CORE.user_address_terms && Array.isArray(state.PERSONALITY_CORE.user_address_terms) && state.PERSONALITY_CORE.user_address_terms.some(term => ackDefault.toLowerCase().includes(term.toLowerCase())))) {
        finalMsg += ` ${address}`;
    }
    finalMsg += `, I don't currently have a specific NLD response for "${message}". For NLD operations, please start with "NLD".`;
    
    return { type: 'log', payload: `[Mystra] ${finalMsg}` };
}

module.exports = {
    initializeMystraCore,
    getMystraResponse
};
