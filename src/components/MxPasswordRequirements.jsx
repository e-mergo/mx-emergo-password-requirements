import { createElement, useEffect, useId } from "react";
import { SingleRequirement } from "./SingleRequirement";
import {
    areAllSatisfied,
    evaluateRequirements,
    formatMinimumLengthLabel,
    usesUnicodeCharacters
} from "../util/password-requirements";
import classNames from "classnames";

/**
 * MxPasswordRequirements element
 *
 * @since 1.0.0
 *
 * @param {String} options.className            Element class name.
 * @param {Object} options.passwordAttribute    Widget password attribute.
 * @param {Object} options.requireNumCharacters Widget minimum length password requirement.
 * @param {Object} options.requireDigit         Widget digit password requirement.
 * @param {Object} options.requireMixedCase     Widget mixed case password requirement.
 * @param {Object} options.requireSymbol        Widget symbol password requirement.
 * @param {Object} options.iconSatisfied        Widget satisfied icon.
 * @param {Object} options.iconNotSatisfied     Widget not satisfied icon.
 * @param {Object} options.evaluationAttribute  Widget evaluation attribute.
 * @param {Object} options.labelHeading         Widget heading label.
 * @param {Object} options.labelNumCharacters   Widget minimum length password requirement label.
 * @param {Object} options.labelDigit           Widget digit password requirement label.
 * @param {Object} options.labelMixedCaseLower  Widget lowercase password requirement label.
 * @param {Object} options.labelMixedCaseUpper  Widget uppercase password requirement label.
 * @param {Object} options.labelSymbol          Widget symbol password requirement label.
 * @param {Object} options.labelSatisfied       Widget screen reader label for a satisfied requirement.
 * @param {Object} options.labelNotSatisfied    Widget screen reader label for a requirement that is not satisfied.
 * @param {Object} options.style                Element styles.
 */
export function MxPasswordRequirements({
    className,
    passwordAttribute,
    requireNumCharacters,
    requireDigit,
    requireMixedCase,
    requireSymbol,
    iconSatisfied,
    iconNotSatisfied,
    evaluationAttribute,
    labelHeading,
    labelNumCharacters,
    labelDigit,
    labelMixedCaseLower,
    labelMixedCaseUpper,
    labelSymbol,
    labelSatisfied,
    labelNotSatisfied,
    style
}) {
    // Link the list to its heading for assistive technology
    const headingId = useId();

    // Only evaluate when the input and all policy expressions are loaded
    const isAvailable = [passwordAttribute, requireNumCharacters, requireDigit, requireMixedCase, requireSymbol].every(
        value => "available" === value?.status
    );

    // Get minimum length, which is undefined while the expression is loading
    const minLength = requireNumCharacters?.value?.toNumber() ?? 0;

    // Evaluate the input against the password policy
    const requirements = evaluateRequirements(passwordAttribute?.value, {
        minLength,
        requireDigit: requireDigit.value,
        requireMixedCase: requireMixedCase.value,
        requireSymbol: requireSymbol.value,
        // Follow the character rules of the Mendix runtime version
        unicodeCharacters: usesUnicodeCharacters(window.mx?.version)
    });
    const allSatisfied = areAllSatisfied(requirements);

    // Map each requirement to its label
    const labels = {
        "minimum-length": formatMinimumLengthLabel(labelNumCharacters.value, minLength),
        digit: labelDigit.value || "",
        lowercase: labelMixedCaseLower.value || "",
        uppercase: labelMixedCaseUpper.value || "",
        symbol: labelSymbol.value || ""
    };

    // Update evaluation attribute after render, only when it is writable and the evaluation changed
    useEffect(() => {
        if (
            isAvailable &&
            evaluationAttribute &&
            "available" === evaluationAttribute.status &&
            !evaluationAttribute.readOnly &&
            allSatisfied !== evaluationAttribute.value
        ) {
            evaluationAttribute.setValue(allSatisfied);
        }
    }, [isAvailable, evaluationAttribute, allSatisfied]);

    // Render nothing until the requirements can be evaluated
    if (!isAvailable) {
        return null;
    }

    // Only label the list with a heading that has text, or screen readers announce an unlabelled list
    const heading = labelHeading.value?.trim();

    return (
        <div
            className={classNames(className, {
                "has-require-digit": requireDigit.value,
                "has-require-mixed-case": requireMixedCase.value,
                "has-require-symbol": requireSymbol.value,
                "all-satisfied": allSatisfied,
                "not-all-satisfied": !allSatisfied,
                // Nothing typed yet
                "is-empty": !passwordAttribute.value
            })}
            style={style}
        >
            {heading && (
                <p id={headingId} className="requirements-heading">
                    {labelHeading.value}
                </p>
            )}
            <ul className="requirements-list" aria-labelledby={heading ? headingId : undefined} aria-live="polite">
                {requirements
                    .filter(item => item.required)
                    .map(item => (
                        <SingleRequirement
                            key={item.key}
                            className={`require-${item.key}`}
                            label={labels[item.key]}
                            satisfied={item.satisfied}
                            icon={item.satisfied ? iconSatisfied : iconNotSatisfied}
                            status={(item.satisfied ? labelSatisfied.value : labelNotSatisfied.value) || ""}
                        />
                    ))}
            </ul>
        </div>
    );
}
