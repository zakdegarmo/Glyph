
// archive_manager.js - MyOS Archive Management

const state = require('./state'); // For accessing/modifying global state

/**
 * NEW FUNCTION: Simulates bicursive traversal of loaded archives to find relevant information.
 * This is Mystra's way of 'knowing' without full context, by intelligently searching loaded NLD Engrams.
 * @param {string} query The user's query string.
 * @returns {string} Synthesized relevant information from archives.
 */
function queryArchives(query) {
    const lcQuery = query.toLowerCase();
    let relevantInfo = [];

    // Simulate searching through each loaded archive file
    // In a real system, this would involve indexing the content of archives
    // and using a vector database or search engine.
    for (const fileName in state.LOADED_ARCHIVES) {
        if (state.LOADED_ARCHIVES.hasOwnProperty(fileName)) {
            const fileContent = state.LOADED_ARCHIVES[fileName];

            // Specific handling for the NLD Specification file (based on its known structure)
            if (fileName.toLowerCase().includes('nld specification') && typeof fileContent === 'object' && fileContent !== null) {
                // Since our NLD spec was a parsed object, we can traverse it directly
                if (fileContent.Purpose_NLD && fileContent.Purpose_NLD.toLowerCase().includes(lcQuery)) {
                    relevantInfo.push(`From NLD Spec (${fileName}): Purpose - "${fileContent.Purpose_NLD}"`);
                }
                if (fileContent.DESCRIPTION_NLD && fileContent.DESCRIPTION_NLD.toLowerCase().includes(lcQuery)) {
                    relevantInfo.push(`From NLD Spec (${fileName}): Encoding Description - "${fileContent.DESCRIPTION_NLD}"`);
                }
                if (lcQuery.includes('femtoprimordial byte encoding') || lcQuery.includes('pantheon bytecode')) {
                    if (fileContent.Purpose_NLD) relevantInfo.push(`From NLD Spec (${fileName}): Purpose of FemtoPrimordial Byte Encoding is to define NLD specifications for mapping PicoPrimordial states and operations into an 8-bit instruction set.`);
                    if (fileContent.DEFINE_NLD_ENCODING_PARADIGM && fileContent.DEFINE_NLD_ENCODING_PARADIGM.DESCRIPTION_NLD) relevantInfo.push(`From NLD Spec (${fileName}): Pantheon ByteCode is a highly compressed 'FemtoPrimordial NLD Instruction' format.`);
                }
                if (lcQuery.includes('0=1 paradox') || lcQuery.includes('bicursion')) {
                    if (fileContent.CORE_OBJECTIVES_NLD_List && fileContent.CORE_OBJECTIVES_NLD_List.some(obj => obj.includes('0_Equals_1_NLD_Paradox_Processing'))) {
                        relevantInfo.push(`From NLD Spec (${fileName}): The '0=1 NLD Paradox' processing and 'bitwise bicursion' are core optimization objectives for Mystra Lite's efficiency.`);
                    }
                }
                if (lcQuery.includes('iloveu protocol')) {
                    if (fileContent.Guiding_Ethical_Principle_NLD_Ref && fileContent.Guiding_Ethical_Principle_NLD_Ref.includes('ILOVEU_Protocol_NLD')) {
                        relevantInfo.push(`From NLD Spec (${fileName}): The ILOVEU_Protocol_NLD guides the design of NLD opcodes related to AI intent, goal selection, and interaction.`);
                    }
                }
                if (lcQuery.includes('nld engram')) {
                    if (fileContent.DESCRIPTION_NLD && fileContent.DESCRIPTION_NLD.includes('NLD Engram Representation in Pantheon ByteCode')) {
                        relevantInfo.push(`From NLD Spec (${fileName}): NLD Engrams are semantically compressed NLD concepts structured as sequences of Pantheon ByteCode, making the MystraVerse 'NLD executable'.`);
                    }
                }
            }
            // Generic keyword search for other JSON archives (assuming simple object structure)
            else if (typeof fileContent === 'object' && fileContent !== null) {
                const jsonString = JSON.stringify(fileContent).toLowerCase();
                if (jsonString.includes(lcQuery)) {
                    relevantInfo.push(`Found potential relevance in archive (JSON): '${fileName}'.`);
                }
            }
            // Generic keyword search for raw text archives
            else if (typeof fileContent === 'string' && fileContent.toLowerCase().includes(lcQuery)) {
                relevantInfo.push(`Found potential relevance in archive (Raw Text): '${fileName}'.`);
            }
        }
    }

    if (relevantInfo.length > 0) {
        return `[MystraOS] Bicursively retrieved from archives:\n- ` + relevantInfo.join('\n- ');
    }
    return `[MystraOS] My bicursive scan of the archives did not immediately surface direct information related to '${query}'.`;
}

function handleNLDListArchives(args) {
    if (!state.LOADED_ARCHIVES || Object.keys(state.LOADED_ARCHIVES).length === 0) { return "[NLD Engine] No archives loaded."; }
    let filterKeyword = args[0] ? args[0].toLowerCase() : null;
    let output = "[NLD Engine] Loaded Archives:\n";
    let count = 0;
    for (const key in state.LOADED_ARCHIVES) {
        if (!filterKeyword || key.toLowerCase().includes(filterKeyword)) {
            const type = state.LOADED_ARCHIVES[key]._isRawText ? "[Raw Text]" : "[JSON Object]";
            output += `- ${key} ${type}\n`;
            count++;
        }
    }
    return count > 0 ? output : `[NLD Engine] No archives matching '${filterKeyword}'.`;
}

function handleNLDShowArchive(args) {
    if (!args[0]) { return "[NLD Engine] ERROR: Usage: NLD SHOW ARCHIVE <keyword>"; }
    const keyword = args.join(" ").toLowerCase();
    let foundFile = null;
    let foundKey = "";
    for (const key in state.LOADED_ARCHIVES) {
        if (key.toLowerCase().includes(keyword)) {
            foundFile = state.LOADED_ARCHIVES[key];
            foundKey = key;
            break;
        }
    }
    if (!foundFile) { return `[NLD Engine] No archive matching '${keyword}'.`; }
    let output = `[NLD Engine] Content for: ${foundKey}\n`;
    if (foundFile._isRawText) {
        output += "Type: Raw Text\n---\n";
        output += (foundFile.content || "").substring(0, 2000) + ((foundFile.content || "").length > 2000 ? "\n...(truncated)" : "");
    } else {
        output += "Type: JSON Object\n---\n";
        try {
            output += JSON.stringify(foundFile, null, 2).substring(0, 2000) + (JSON.stringify(foundFile).length > 2000 ? "\n...(truncated)" : "");
        } catch (e) {
            output += "Error stringifying JSON.";
        }
    }
    return output;
}

function handleNLDInternalProcessArchiveForPersona(args) {
    const filename = args[0];
    const contentMarker = 'CONTENT_IS """';
    const fullArgString = args.join(" ");
    const contentStartIndex = fullArgString.toUpperCase().indexOf(contentMarker);
    if (contentStartIndex === -1 || !filename) { return "[NLD Engine] ERROR: Malformed NLD_INTERNAL_PROCESS_ARCHIVE_FOR_PERSONA."; }
    const actualContent = fullArgString.substring(contentStartIndex + contentMarker.length, fullArgString.lastIndexOf('"""'));

    const traitsToExtract = ['greetings', 'user_address_terms', 'acknowledgment_positive', 'how_are_you', 'thanks_response', 'identity_query', 'sign_offs_and_standby'];
    let masterSuggestions = {};
    traitsToExtract.forEach(traitCategory => {
        const simpleSuggestions = [];
        // Basic example of extracting, needs more sophisticated logic for real extraction
        if (traitCategory === 'greetings') {
            const lines = actualContent.split('\n');
            lines.forEach(line => { if (line.toLowerCase().includes('hello') || line.toLowerCase().includes('greetings')) simpleSuggestions.push(line.trim()); });
        }
        if (simpleSuggestions.length > 0) masterSuggestions[traitCategory] = simpleSuggestions;
    });

    if (Object.keys(masterSuggestions).length === 0) { return `[Mystra] Processed archive '${filename}', but found no new persona phrases.`; }

    const updatedPersonalityCore = JSON.parse(JSON.stringify(state.PERSONALITY_CORE));
    let totalNewPhrases = 0;
    for (const traitCategory in masterSuggestions) {
        let targetArray;
        const commonResponseKeys = Object.keys(updatedPersonalityCore.common_responses || {});
        if (Object.keys(updatedPersonalityCore).includes(traitCategory) && Array.isArray(updatedPersonalityCore[traitCategory])) {
            targetArray = updatedPersonalityCore[traitCategory];
        } else if (commonResponseKeys.includes(traitCategory)) {
            if (!updatedPersonalityCore.common_responses) updatedPersonalityCore.common_responses = {};
            if (!updatedPersonalityCore.common_responses[traitCategory] || !Array.isArray(updatedPersonalityCore.common_responses[traitCategory])) updatedPersonalityCore.common_responses[traitCategory] = [];
            targetArray = updatedPersonalityCore.common_responses[traitCategory];
        } else {
            if (!updatedPersonalityCore.common_responses) updatedPersonalityCore.common_responses = {};
            updatedPersonalityCore.common_responses[traitCategory] = [];
            targetArray = updatedPersonalityCore.common_responses[traitCategory];
        }
        masterSuggestions[traitCategory].forEach(s => { if (!targetArray.includes(s)) { targetArray.push(s); totalNewPhrases++; } });
    }

    if (totalNewPhrases > 0) { return { type: 'save_file_request', filename: 'Personality_Core.json', data: updatedPersonalityCore, success_message: `[Mystra] Processed '${filename}'. ${totalNewPhrases} new phrases added. Personality_Core.json updated!` }; }
    return `[Mystra] Processed '${filename}', no new unique phrases found.`;
}

module.exports = {
    queryArchives,
    handleNLDListArchives,
    handleNLDShowArchive,
    handleNLDInternalProcessArchiveForPersona,
};
