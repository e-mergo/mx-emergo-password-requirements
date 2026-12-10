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
 * @param {Boolean} options.satisfied Whether the requirement is satisfied.
 * @param {Object}  options.icon      Icon object. See {@link https://docs.mendix.com/apidocs-mxsdk/apidocs/pluggable-widgets-client-apis/#icon-value}.
 * @param {String}  options.status    Screen reader text describing whether the requirement is satisfied.
 */
export const SingleRequirement = ({ className, label, satisfied, icon, status }) => (
    // Announce the full item, label included, when its status changes
    <li
        className={classNames("requirement-item", className, {
            "is-satisfied": satisfied,
            "not-satisfied": !satisfied
        })}
        aria-atomic="true"
    >
        <Icon className="requirement-icon" icon={icon} />
        <span className="requirement-label">{label}</span>
        {status && <span className="requirement-status">{` ${status}`}</span>}
    </li>
);
