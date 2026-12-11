import { createElement } from "react";
import { MxPasswordRequirements } from "./components/MxPasswordRequirements";
import classNames from "classnames";
import "./ui/PasswordRequirements.scss";

/**
 * PasswordRequirements element
 *
 * @since 1.0.0
 *
 * @param {String} options.class Mendix widget class name.
 */
export function PasswordRequirements({ class: widgetClassName, ...props }) {
    return (
        <MxPasswordRequirements
            // The password-requirements class is deprecated, kept for existing theme styles
            className={classNames(widgetClassName, "widget-password-requirements", "password-requirements")}
            {...props}
        />
    );
}
