import { createElement } from "react";
import classNames from "classnames";
import { SingleRequirement } from "./components/SingleRequirement";
import { getPreviewRequirements } from "./util/preview-requirements";
import styles from "./ui/PasswordRequirements.scss";

/**
 * Widget preview element
 *
 * Renders the widget in design mode as it looks before the user types a password: the heading and every
 * requirement of the password policy, none of them satisfied. Preview props hold the configured values instead of
 * runtime values, so expressions cannot be evaluated. Requirements with a dynamic expression are shown, and a
 * dynamic minimum length is shown as "n", like in structure mode.
 *
 * @since 1.1.0
 *
 * @param {String} options.class                Mendix widget class name.
 * @param {Object} options.styleObject          Mendix widget element styles.
 * @param {Object} options.iconNotSatisfied     Widget not satisfied icon. See {@link https://docs.mendix.com/apidocs-mxsdk/apidocs/pluggable-widgets-client-apis/#icon-value}.
 * @param {String} options.labelHeading         Widget heading label.
 * @param {String} options.labelNotSatisfied    Widget screen reader label for a requirement that is not satisfied.
 * @param {String} options.requireNumCharacters Widget minimum length password requirement expression.
 * @param {String} options.requireDigit         Widget digit password requirement expression.
 * @param {String} options.requireMixedCase     Widget mixed case password requirement expression.
 * @param {String} options.requireSymbol        Widget symbol password requirement expression.
 * @param {String} options.labelNumCharacters   Widget minimum length password requirement label.
 * @param {String} options.labelDigit           Widget digit password requirement label.
 * @param {String} options.labelMixedCaseLower  Widget lowercase password requirement label.
 * @param {String} options.labelMixedCaseUpper  Widget uppercase password requirement label.
 * @param {String} options.labelSymbol          Widget symbol password requirement label.
 */
export function preview({
    class: widgetClassName,
    styleObject,
    iconNotSatisfied,
    labelHeading,
    labelNotSatisfied,
    ...values
}) {
    const requirements = getPreviewRequirements(values);
    const keys = requirements.map(({ key }) => key);

    // Icon in the shape of a runtime icon value
    const icon = iconNotSatisfied ? { value: iconNotSatisfied } : undefined;

    return (
        <div
            // The password-requirements class is deprecated, kept for existing theme styles
            className={classNames(widgetClassName, "widget-password-requirements", "password-requirements", {
                "has-require-digit": keys.includes("digit"),
                "has-require-mixed-case": keys.includes("lowercase"),
                "has-require-symbol": keys.includes("symbol"),
                "not-all-satisfied": true,
                "is-empty": true
            })}
            style={styleObject}
        >
            {labelHeading?.trim() && <p className="requirements-heading">{labelHeading}</p>}
            <ul className="requirements-list">
                {requirements.map(({ key, label }) => (
                    <SingleRequirement
                        key={key}
                        className={`require-${key}`}
                        label={label}
                        satisfied={false}
                        icon={icon}
                        status={labelNotSatisfied}
                    />
                ))}
            </ul>
        </div>
    );
}

/**
 * Return the widget preview styles
 *
 * @since 1.1.0
 *
 * @return {String} CSS styles
 */
export function getPreviewCss() {
    return styles;
}
