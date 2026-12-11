import { getPreviewRequirements, parseStaticInteger } from "./preview-requirements";

/**
 * Placeholder for the minimum length in the minimum length caption
 *
 * @type {String}
 */
const MIN_LENGTH_PLACEHOLDER = "%num%";

/**
 * Return the configuration problems to show in Studio Pro
 *
 * Required properties are already checked by Studio Pro. This reports a password policy and captions that are valid
 * but do not show as intended. Expressions are only available as their source text, so only literal values are
 * checked.
 *
 * @since 1.1.0
 *
 * @param  {Object} values Widget property values, as Studio Pro passes them to the editor config.
 * @return {Object[]} Problems, each with `severity`, `message` and optionally `property`
 */
export function getConfigurationProblems(values) {
    const problems = [];
    const minLength = parseStaticInteger(values.requireNumCharacters);
    const caption = values.labelNumCharacters || "";

    // A negative minimum length turns the requirement off, like 0
    if (undefined !== minLength && minLength < 0) {
        problems.push({
            property: "requireNumCharacters",
            severity: "warning",
            message: "The minimum length is negative, so the requirement is not shown. Use 0 to turn it off."
        });
    }

    // Nothing to evaluate when every requirement is turned off
    if (!getPreviewRequirements(values).length) {
        problems.push({
            severity: "warning",
            message:
                "Every password requirement is turned off, so the widget only shows its heading and the evaluation is always true."
        });
    }

    // Check the caption only when the minimum length requirement can be shown
    if (!caption.includes(MIN_LENGTH_PLACEHOLDER) && (undefined === minLength || minLength > 0)) {
        if (undefined === minLength) {
            problems.push({
                property: "labelNumCharacters",
                severity: "warning",
                message: `The minimum length is dynamic, but this caption has no ${MIN_LENGTH_PLACEHOLDER}, so it does not show the minimum length.`
            });
        } else if (!caption.includes(String(minLength))) {
            problems.push({
                property: "labelNumCharacters",
                severity: "warning",
                message: `This caption has no ${MIN_LENGTH_PLACEHOLDER} and does not mention the minimum length of ${minLength}. Use ${MIN_LENGTH_PLACEHOLDER} to show the minimum length.`
            });
        }
    }

    return problems;
}
