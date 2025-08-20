
// app_state_manager.js - MyOS Application State Persistence

const state = require('./state'); // For accessing/modifying global state

function handleNLDSaveAppState() {
    const appState = {
        NLD_ENTITIES: state.NLD_ENTITIES,
        CURRENT_NLD_DIMENSION: state.CURRENT_NLD_DIMENSION,
        PERSONALITY_CORE_SNAPSHOT: state.PERSONALITY_CORE,
        timestamp: new Date().toISOString()
    };
    return { type: 'save_app_state_request', data: appState, success_message: "[Mystra] App state ready to save." };
}

function handleNLDLoadAppState(args) {
    const marker = 'FROM_DATA """';
    const fullArgString = args.join(" ");
    const contentStartIndex = fullArgString.toUpperCase().indexOf(marker);
    if (contentStartIndex === -1) { return "[NLD Engine] ERROR: Malformed LOAD_APP_STATE."; }
    const jsonDataString = fullArgString.substring(contentStartIndex + marker.length, fullArgString.lastIndexOf('"""'));
    try {
        const loadedState = JSON.parse(jsonDataString);
        if (loadedState.NLD_ENTITIES) state.NLD_ENTITIES = loadedState.NLD_ENTITIES;
        if (loadedState.CURRENT_NLD_DIMENSION) state.CURRENT_NLD_DIMENSION = loadedState.CURRENT_NLD_DIMENSION;
        if (loadedState.PERSONALITY_CORE_SNAPSHOT) state.PERSONALITY_CORE = loadedState.PERSONALITY_CORE_SNAPSHOT;
        return `[Mystra] App state loaded from: ${loadedState.timestamp || 'Unknown'}.`;
    } catch (e) {
        return `[NLD Engine] ERROR parsing state data: ${e.message}`;
    }
}

module.exports = {
    handleNLDSaveAppState,
    handleNLDLoadAppState,
};
