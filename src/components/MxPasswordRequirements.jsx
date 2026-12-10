import { createElement, useEffect, useId } from "react";
import { SingleRequirement } from "./SingleRequirement";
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

    // Define test regexes which are checking for invalid requirements, all situations where the input does NOT match.
    // See https://stackoverflow.com/a/33589907
    const digitRegex = /[^0-9]*/;
    const lowercaseRegex = /[^a-z]*/;
    const uppercaseRegex = /[^A-Z]*/;
    const symbolRegex = /[0-9a-zA-Z]*/;

    // Define helper for checking full regex match
    // See: https://stackoverflow.com/a/447258/3601434
    const matchExact = (r, str) => str === str.match(r)[0];

    // Only evaluate when the input and all policy expressions are loaded
    const isAvailable = [passwordAttribute, requireNumCharacters, requireDigit, requireMixedCase, requireSymbol].every(
        value => "available" === value?.status
    );

    // Get input to evaluate
    const input = passwordAttribute?.value || "";

    // Get minimum length, which is undefined while the expression is loading
    const minLength = requireNumCharacters?.value?.toNumber() ?? 0;

    // Setup list of evaluated requirements
    const requirements = [
        {
            className: "require-minimum-length",
            label: (labelNumCharacters.value || "").replace("%num%", minLength.toString()),
            required: minLength > 0,
            satisfied: input.length >= minLength
        },
        {
            className: "require-digit",
            label: labelDigit.value || "",
            required: requireDigit.value,
            satisfied: !matchExact(digitRegex, input)
        },
        {
            className: "require-lowercase",
            label: labelMixedCaseLower.value || "",
            required: requireMixedCase.value,
            satisfied: !matchExact(lowercaseRegex, input)
        },
        {
            className: "require-uppercase",
            label: labelMixedCaseUpper.value || "",
            required: requireMixedCase.value,
            satisfied: !matchExact(uppercaseRegex, input)
        },
        {
            className: "require-symbol",
            label: labelSymbol.value || "",
            required: requireSymbol.value,
            satisfied: !matchExact(symbolRegex, input)
        }
    ];

    // Check all required satisfactions
    const allSatisfied = requirements.filter(a => a.required).every(a => a.satisfied);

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

    return (
        <div
            className={classNames(className, {
                "has-require-digit": requireDigit.value,
                "has-require-mixed-case": requireMixedCase.value,
                "has-require-symbol": requireSymbol.value,
                "all-satisfied": allSatisfied,
                "not-all-satisfied": !allSatisfied
            })}
            style={style}
        >
            <p id={headingId} className="requirements-heading">
                {labelHeading.value}
            </p>
            <ul className="requirements-list" aria-labelledby={headingId} aria-live="polite">
                {requirements
                    .filter(item => item.required)
                    .map(item => (
                        <SingleRequirement
                            key={item.className}
                            className={item.className}
                            label={item.label}
                            satisfied={item.satisfied}
                            icon={item.satisfied ? iconSatisfied : iconNotSatisfied}
                            status={(item.satisfied ? labelSatisfied.value : labelNotSatisfied.value) || ""}
                        />
                    ))}
            </ul>
        </div>
    );
}
