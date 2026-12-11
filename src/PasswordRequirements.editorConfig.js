import { getConfigurationProblems } from "./util/configuration-problems";
import { getPreviewRequirements } from "./util/preview-requirements";

/**
 * Return the widget appearance definition
 *
 * Shows the heading and the requirements of the password policy in structure mode. Requirements with a dynamic
 * expression are shown and marked as dynamic.
 *
 * @since 1.1.0
 *
 * @param  {Object}  values     Widget property values.
 * @param  {Boolean} isDarkMode Whether Studio Pro uses the dark theme.
 * @param  {Array}   version    Studio Pro version.
 * @return {Object}  Preview definition
 */
export function getPreview(values, isDarkMode, version) {
    // Color for secondary text
    const mutedColor = isDarkMode ? "#A6A6A6" : "#6C717C";
    const requirements = getPreviewRequirements(values);

    return {
        type: "Container",
        borders: true,
        padding: 8,
        children: [
            {
                type: "Container",
                padding: 4,
                children: [{ type: "Text", content: values.labelHeading || "[No heading]", bold: true }]
            },
            ...(requirements.length
                ? requirements.map(requirement => getRequirementPreview(requirement, mutedColor))
                : [
                      {
                          type: "Container",
                          padding: 4,
                          children: [{ type: "Text", content: "No requirements", fontColor: mutedColor }]
                      }
                  ])
        ]
    };
}

/**
 * Return the structure preview of a single requirement
 *
 * @param  {Object} requirement Requirement, as returned by getPreviewRequirements().
 * @param  {String} mutedColor  Font color for secondary text.
 * @return {Object} Preview definition
 */
function getRequirementPreview({ label, dynamic }, mutedColor) {
    return {
        type: "RowLayout",
        padding: 4,
        columnSize: "grow",
        children: [
            // Empty circle, like a requirement that is not satisfied yet
            { type: "Text", content: "\u25CB", fontColor: mutedColor, grow: 0 },
            { type: "Text", content: `\u2002${label || "[No caption]"}` },
            dynamic && { type: "Text", content: "Dynamic", fontColor: mutedColor, grow: 0 }
        ].filter(Boolean)
    };
}

/**
 * Return the custom widget caption
 *
 * @since 1.1.0
 *
 * @param  {Object} values   Widget property values.
 * @param  {String} platform Studio Pro platform.
 * @return {String} Custom caption
 */
export function getCustomCaption(values, platform) {
    return values.passwordAttribute ? `Password Requirements (${values.passwordAttribute})` : "Password Requirements";
}

/**
 * Return the configuration problems to show in Studio Pro
 *
 * @since 1.1.0
 *
 * @param  {Object} values Widget property values.
 * @return {Array}  Problems
 */
export function check(values) {
    return getConfigurationProblems(values);
}
