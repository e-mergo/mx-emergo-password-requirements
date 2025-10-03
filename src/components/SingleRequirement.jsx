import { createElement } from "react";
import { Icon } from "./Icon";
import classNames from "classnames";

/**
 * SingleRequirement element
 *
 * @since 1.0.0
 *
 * @param {String}  options.className Element class of the requirement.
 * @param {String}  options.label     Label of the requirement.
 * @param {Boolean} options.required  Whether the item is required.
 * @param {Boolean} options.satisfied Whether the requirement is satisfied.
 * @param {Object}  options.icon      Icon object. See {@link https://docs.mendix.com/apidocs-mxsdk/apidocs/pluggable-widgets-client-apis/#icon-value}.
 */
export function SingleRequirement({ className, label, required, satisfied, icon }) {
    // Conditional show
    if (!required) {
        return null;
    }

    return (
        <div
            className={classNames("requirement-item", className, {
                "is-satisfied": satisfied,
                "not-satisfied": !satisfied
            })}
        >
            <Icon className="requirement-icon" icon={icon} />
            <span className="requirement-label">{label}</span>
        </div>
    );
}
