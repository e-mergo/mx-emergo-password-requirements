import { Fragment, createElement } from "react";
import classNames from "classnames";

/**
 * Icon element
 *
 * @since 1.0.0
 *
 * @param {String} options.className Icon class name.
 * @param {Object} options.icon      Icon object. See {@link https://docs.mendix.com/apidocs-mxsdk/apidocs/pluggable-widgets-client-apis/#icon-value}.
 */
export function Icon({ className, icon }) {
    // Icon value is undefined while it is loading
    const value = icon?.value;

    return (
        <Fragment>
            {value?.iconClass && (
                <span
                    aria-hidden
                    className={classNames(
                        className,
                        {
                            glyphicon: "glyph" === value.type
                        },
                        value.iconClass
                    )}
                ></span>
            )}
            {value?.iconUrl && <img className={className} aria-hidden alt="" src={value.iconUrl} />}
        </Fragment>
    );
}
