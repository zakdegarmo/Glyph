
// utils.js - MyOS General Utilities

function getRandomElement(arr) {
    if (!arr || arr.length === 0) return "";
    return arr[Math.floor(Math.random() * arr.length)];
}

function getAddressTerm(personalityCore) {
    const terms = personalityCore.user_address_terms;
    if (Array.isArray(terms) && terms.length > 0) {
        return getRandomElement(terms);
    }
    return "";
}

function parseSEAparams(paramStringArray, actualityAxisMap) {
    let s_val, e_val, a_val;
    paramStringArray.forEach(param => {
        const i = param.indexOf('=');
        if (i === -1) return;
        const k = param.substring(0, i).trim();
        const v = param.substring(i + 1).trim();
        if (!v && k.toUpperCase() === 'A' && (v === "0" || v === undefined)) {
            // Special handling for A=0 or A without value for null actuality
            a_val = actualityAxisMap["A=0"] !== undefined ? actualityAxisMap["A=0"] : 0;
            return;
        }
        const uK = k.toUpperCase();
        const uV = v ? v.toUpperCase() : undefined;
        if (uK === 'S') s_val = parseInt(v);
        else if (uK === 'E') e_val = parseInt(v);
        else if (uK === 'A') {
            a_val = actualityAxisMap[uV] !== undefined ? actualityAxisMap[uV] : parseFloat(v);
        }
    });
    return { s_val, e_val, a_val };
}

// Ensure parsing of complex NLD arguments, like "NLD command <id> WITH param=value, other=value"
function parseNLDArgs(argsArray, keyword = 'WITH') {
    const keywordIndex = argsArray.map(arg => arg.toUpperCase()).indexOf(keyword.toUpperCase());
    let mainArgs = argsArray;
    let params = {};

    if (keywordIndex !== -1) {
        mainArgs = argsArray.slice(0, keywordIndex);
        const paramString = argsArray.slice(keywordIndex + 1).join(' ');
        paramString.split(/\s*,\s*/).forEach(p => {
            const eqIndex = p.indexOf('=');
            if (eqIndex !== -1) {
                const key = p.substring(0, eqIndex).trim();
                let value = p.substring(eqIndex + 1).trim();
                // Attempt to parse numbers, booleans, or keep as string
                if (!isNaN(parseFloat(value)) && isFinite(value)) {
                    value = parseFloat(value);
                } else if (value.toLowerCase() === 'true') {
                    value = true;
                } else if (value.toLowerCase() === 'false') {
                    value = false;
                }
                params[key.toLowerCase()] = value;
            }
        });
    }
    return { mainArgs, params };
}

module.exports = {
    getRandomElement,
    getAddressTerm,
    parseSEAparams,
    parseNLDArgs
};
