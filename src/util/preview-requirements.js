import { formatMinimumLengthLabel } from "./password-requirements";

/**
 * Parse an expression that is a literal boolean
 *
 * In Studio Pro, expression properties are only available as their source text, like "true" or
 * "$currentObject/RequireDigit".
 *
 * @since 1.1.0
 *
 * @param  {String} expression Expression source text.
 * @return {Boolean|undefined} The boolean, or undefined when the expression is not a literal boolean
 */
export function parseStaticBoolean(expression) {
    const match = String(expression ?? "")
        .trim()
        .match(/^(true|false)$/i);

    return match ? "true" === match[1].toLowerCase() : undefined;
}

/**
 * Parse an expression that is a literal integer
 *
 * @since 1.1.0
 *
 * @param  {String} expression Expression source text.
 * @return {Number|undefined} The integer, or undefined when the expression is not a literal integer
 */
export function parseStaticInteger(expression) {
    const text = String(expression ?? "").trim();

    return /^-?\d+$/.test(text) ? parseInt(text, 10) : undefined;
}

/**
 * Return the requirements to show in the Studio Pro preview
 *
 * A requirement is left out when its expression is literally false, or 0 or less for the minimum length.
 * Requirements with any other expression are shown, and marked as dynamic when their expression is not a
 * literal value.
 *
 * @since 1.1.0
 *
 * @param  {Object} values Widget property values, as Studio Pro passes them to the editor config.
 * @return {Object[]} Requirements, each with `key`, `label` and `dynamic`
 */
export function getPreviewRequirements(values) {
    const minLength = parseStaticInteger(values.requireNumCharacters);

    // Policy expression, label and minimum length per requirement, in the order the widget shows them
    const requirements = [
        {
            key: "minimum-length",
            required: undefined === minLength ? undefined : minLength > 0,
            // Show "n" in place of a minimum length that is only known at runtime
            label: formatMinimumLengthLabel(values.labelNumCharacters, undefined === minLength ? "n" : minLength)
        },
        { key: "digit", required: parseStaticBoolean(values.requireDigit), label: values.labelDigit },
        { key: "lowercase", required: parseStaticBoolean(values.requireMixedCase), label: values.labelMixedCaseLower },
        { key: "uppercase", required: parseStaticBoolean(values.requireMixedCase), label: values.labelMixedCaseUpper },
        { key: "symbol", required: parseStaticBoolean(values.requireSymbol), label: values.labelSymbol }
    ];

    return requirements
        .filter(({ required }) => false !== required)
        .map(({ key, required, label }) => ({ key, label: label || "", dynamic: undefined === required }));
}
