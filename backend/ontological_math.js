
// ontological_math.js - MyOS Foundational Mathematical & Ontological Operations

const config = require('./config'); // For NLD_ID_LENGTH

// --- Helper: padValue(value, length) ---
// Purpose: Ensures a number string is padded with leading zeros to a specified length.
function padValue(value, length) {
    return String(value).padStart(length, '0');
}

// --- Function: ConvertFromDecimal(inputDec, targetBase) ---
// Purpose: Converts a decimal integer to its string representation in a specified base (1 to 10).
// Special Rule: Base 1 is represented by "0".
function ConvertFromDecimal(inputDec, targetBase) {
    if (targetBase === 1) {
        return "0"; // Base 1 only has one symbol: 0 (representing pure potential)
    }

    if (inputDec === 0) {
        return "0";
    }

    let result = "";
    let tempDec = inputDec;

    while (tempDec > 0) {
        let remainder = tempDec % targetBase;
        result = String(remainder) + result; // Prepend remainder
        tempDec = Math.floor(tempDec / targetBase);
    }

    return result;
}

// --- Function: ConvertFromBase(stringValue, sourceBase) ---
// Purpose: Converts a string representation of a number in a specified base (1 to 10) to a decimal integer.
// Special Rule: Base 1 input ("0") converts to 0 decimal.
function ConvertFromBase(stringValue, sourceBase) {
    if (sourceBase === 1) {
        return 0; // Any representation in Base 1 (e.g., "0") is conceptually 0
    }

    let decimalValue = 0;
    let power = 0;

    // Iterate from right to left (least significant digit to most significant)
    for (let i = stringValue.length - 1; i >= 0; i--) {
        let digit = parseInt(stringValue[i], sourceBase); // Use parseInt with sourceBase
        if (isNaN(digit) || digit >= sourceBase) {
            throw new Error(`Invalid digit '${stringValue[i]}' for base ${sourceBase}`);
        }
        decimalValue += digit * Math.pow(sourceBase, power);
        power++;
    }

    return decimalValue;
}

// --- Function: incrementSegment(segmentValue, segmentBase, segmentLength) ---
// Purpose: Increments a single NLD identifier segment (e.g., "0999") by one,
//          handling overflow and returning a carry flag. This is the "bit shift" for a segment.
function incrementSegment(segmentValue, segmentBase, segmentLength) {
    let decimalValue = ConvertFromBase(segmentValue, segmentBase);
    decimalValue += 1;

    let carry = false;
    let maxSegmentValue = Math.pow(segmentBase, segmentLength) - 1; // e.g., for base 10, length 4: 10^4 - 1 = 9999

    if (decimalValue > maxSegmentValue) {
        decimalValue = 0; // Reset to 0 if overflow
        carry = true;
    }

    let newSegmentValue = padValue(decimalValue, segmentLength);
    return { newSegmentValue, carry };
}

// --- Function: countNLDIdentifier (Conceptual 3D Counting/NLD ID Incrementer) ---
// Purpose: Increments an NLD identifier string (XXXX-YYYY-ZZZZ-...) applying BaseLogic and carry mechanics.
// This implements the recursive expansion logic.
function countNLDIdentifier(currentNLDIdString, initialBaseLogic = 10) { // Default to Base 10 for simplicity
    const segments = currentNLDIdString.split('-');
    let carry = true; // Start with a carry to increment the lowest segment

    // Process segments from right to left (least significant to most significant)
    for (let i = segments.length - 1; i >= 0 && carry; i--) {
        const segment = segments[i];
        let segmentBase = initialBaseLogic; // Default base, could be derived from config or lookup later
        let segmentLength = config.NLD_ID_LENGTH; // e.g., 4

        // Apply specific base logic based on segment position or inferred type
        // This is a conceptual placeholder for more complex BaseLogic determination
        if (i === 0) { // First segment is BaseLogic Identifier (XXXX)
            segmentBase = initialBaseLogic; // Or a specific BaseLogic for the overall system's base count (e.g., 10 for overall system counting)
            // Special handling for 0000 representing Base 1 / VOID
            if (segment === '0000') {
                 // If the BLV itself is 0000, and we try to increment it, it remains 0000 and does not carry conceptually unless a new dimension is created.
                 // This models the 'Quantified Faith' where 0=1 makes the next 1.
                 // For now, treat 0000 as stable until explicit dimension shift.
                 carry = false; // It doesn't auto-increment unless a higher NLD indicates it.
            }
        }
        // Placeholder: Add logic to determine segmentBase and segmentLength based on position (e.g., YYYY is Dewey Matrix, ZZZZ is DDC)
        // For simplicity, assuming Base 10 for all 4-digit segments here.

        const { newSegmentValue, newCarry } = incrementSegment(segment, segmentBase, segmentLength);
        segments[i] = newSegmentValue;
        carry = newCarry;
    }

    // If there's still a carry after the leftmost segment, it implies a new dimension
    if (carry) {
        // This is the "universe waiting to exhale" moment, expanding a new dimension
        // A new 0001 segment would be prepended or appended,
        // or a conceptual shift to a new higher-order NLD_ID_STRING is needed.
        // This is where BaseLogic (0000) might "flip" to 0001 (representing the next major conceptual tier/base).
        // This is where (BLE+1)((DDV^(n-1))^2) comes into play conceptually.
        console.warn("[countNLDIdentifier] Conceptual overflow: A new NLD dimension is emerging!");
        // The caller (e.g., the content generator) needs to handle this.
    }

    return segments.join('-');
}


module.exports = {
    padValue,
    ConvertFromDecimal,
    ConvertFromBase,
    incrementSegment,
    countNLDIdentifier,
};
