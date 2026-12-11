/**
 * Characters that count as a symbol, as defined by the Mendix runtime in every supported version
 *
 * @since 1.1.0
 *
 * @type {String}
 */
export const SYMBOLS = "`~!@#$%^&*()-_=+[{]}\\|;:'\"<,>./?";

/**
 * First Mendix version that is known to check digits and letters with Unicode character classes
 *
 * Mendix 9.24, 10.6 and 10.12 only accept ASCII digits and letters, Mendix 10.13 and later accept any Unicode
 * digit and letter. Verified in the runtimes of 9.24.3, 9.24.44, 10.6.0, 10.6.25, 10.12.0, 10.13.0, 10.15.0,
 * 10.18.3, 10.24 and 11.
 *
 * @type {Number[]}
 */
const UNICODE_CHARACTERS_SINCE = [10, 13];

// Character tests, per set of rules
const CHARACTER_TESTS = {
    ascii: {
        digit: /^[0-9]$/,
        lowercase: /^[a-z]$/,
        uppercase: /^[A-Z]$/
    },
    unicode: {
        digit: /^\p{Nd}$/u,
        lowercase: /^\p{Lowercase}$/u,
        uppercase: /^\p{Uppercase}$/u
    }
};

/**
 * Check whether the Mendix runtime checks digits and letters with Unicode character classes
 *
 * @since 1.1.0
 *
 * @param  {String}  mendixVersion Mendix version, like "10.24.28.129343" from `window.mx.version`.
 * @return {Boolean} Whether Unicode character classes apply. False for an unknown version.
 */
export function usesUnicodeCharacters(mendixVersion) {
    const [major, minor] = String(mendixVersion || "")
        .split(".")
        .map(part => parseInt(part, 10));

    // Require both a major and a minor version
    if (!Number.isInteger(major) || !Number.isInteger(minor)) {
        return false;
    }

    const [sinceMajor, sinceMinor] = UNICODE_CHARACTERS_SINCE;

    return major > sinceMajor || (major === sinceMajor && minor >= sinceMinor);
}

/**
 * Check whether any UTF-16 code unit of a string passes a test
 *
 * Like the Mendix runtime, characters outside the Basic Multilingual Plane are tested as two separate
 * surrogates, which never match a character class.
 *
 * @param  {String}   password Password to test.
 * @param  {Function} matches  Test for a single code unit.
 * @return {Boolean} Whether any code unit passes the test
 */
const hasCharacter = (password, matches) => {
    for (let i = 0; i < password.length; i++) {
        if (matches(password[i])) {
            return true;
        }
    }

    return false;
};

/**
 * Evaluate a password against the password policy
 *
 * Returns every requirement, including the ones that are not required by the policy.
 *
 * @since 1.1.0
 *
 * @param  {String}  input                     Password to evaluate.
 * @param  {Object}  options                   Password policy.
 * @param  {Number}  options.minLength         Minimum number of characters. 0 disables the requirement.
 * @param  {Boolean} options.requireDigit      Whether a digit is required.
 * @param  {Boolean} options.requireMixedCase  Whether both a lowercase and an uppercase letter are required.
 * @param  {Boolean} options.requireSymbol     Whether a symbol is required.
 * @param  {Boolean} options.unicodeCharacters Whether any Unicode digit and letter counts, instead of ASCII only.
 * @return {Object[]} Requirements, each with `key`, `required` and `satisfied`.
 */
export function evaluateRequirements(
    input,
    { minLength, requireDigit, requireMixedCase, requireSymbol, unicodeCharacters }
) {
    const password = input || "";
    const tests = CHARACTER_TESTS[unicodeCharacters ? "unicode" : "ascii"];

    return [
        {
            key: "minimum-length",
            required: minLength > 0,
            // Length in UTF-16 code units, like the Mendix runtime
            satisfied: password.length >= minLength
        },
        {
            key: "digit",
            required: !!requireDigit,
            satisfied: hasCharacter(password, char => tests.digit.test(char))
        },
        {
            key: "lowercase",
            required: !!requireMixedCase,
            satisfied: hasCharacter(password, char => tests.lowercase.test(char))
        },
        {
            key: "uppercase",
            required: !!requireMixedCase,
            satisfied: hasCharacter(password, char => tests.uppercase.test(char))
        },
        {
            key: "symbol",
            required: !!requireSymbol,
            satisfied: hasCharacter(password, char => SYMBOLS.includes(char))
        }
    ];
}

/**
 * Return the label of the minimum length requirement, with the minimum length filled in
 *
 * Every %num% placeholder in the label is replaced.
 *
 * @since 1.1.0
 *
 * @param  {String}        label     Label, which may contain the %num% placeholder.
 * @param  {Number|String} minLength Minimum length, or a text to show in its place.
 * @return {String} Label
 */
export function formatMinimumLengthLabel(label, minLength) {
    // Split and join, so the value is inserted literally, without replacement patterns like "$&"
    return (label || "").split("%num%").join(String(minLength));
}

/**
 * Check whether all required requirements are satisfied
 *
 * @since 1.1.0
 *
 * @param  {Object[]} requirements Requirements as returned by `evaluateRequirements()`.
 * @return {Boolean} Whether every required requirement is satisfied.
 */
export function areAllSatisfied(requirements) {
    return requirements.filter(requirement => requirement.required).every(requirement => requirement.satisfied);
}
