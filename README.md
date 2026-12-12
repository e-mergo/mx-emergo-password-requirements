# Password Requirements

Mendix custom widget for displaying evaluations of password requirements

**Password Requirements** is a Mendix widget created by [E-mergo](https://www.e-mergo.nl). Use this widget to display evaluations of selected password requirements. The widget supports RTL layouts.

This widget is [hosted on GitHub](https://github.com/e-mergo/mx-emergo-password-requirements). You can report bugs and discuss features on the [issues page](https://github.com/e-mergo/mx-emergo-password-requirements/issues).

## Disclaimer

This widget is created free of charge for Mendix developers, personal or professional. E-mergo developers aim to maintain the functionality of this widget with each new release of Mendix. However, this product does not ship with any warranty of support. If you require any updates to the widget or would like to request additional features, please inquire for E-mergo's commercial plans for supporting your widget needs at support@e-mergo.nl.

## Features

Below is a detailed description of the available features of this widget.

### Password

Select the attribute which holds the password input. The attribute's value is evaluated for each of the password requirements. Password requirements are evaluated as soon as the user input is updated in the password attribute. Use the input widget's "While user is entering data" events setting to apply changes and evaluations instantly.

### Password policy

Set the requirements of the password to mimic the security setup. The widget cannot interpret the system's password policy, therefore the requirements need to be set manually. Requirements that can be set are 1) Minimum length, 2) Require digit, 3) Require mixed case and 4) Require symbol.

The widget counts characters the same way as the Mendix runtime, which depends on the Mendix version:

-   **Symbols**: only these characters count as a symbol: `` `~!@#$%^&*()-_=+[{]}\|;:'"<,>./? ``. A space, accented letters and other characters like `€` or `§` do not count as a symbol.
-   **Digits and letters in Mendix 10.13 and later**: any Unicode digit and letter counts, so `é` counts as a lowercase letter and `É` as an uppercase letter.
-   **Digits and letters in earlier Mendix versions**: only `0-9`, `a-z` and `A-Z` count. Accented letters like `é` do not count as a letter.
-   **Length**: characters outside the Basic Multilingual Plane, like most emoji, count as two characters.

The widget reads the Mendix version from the running app. When the version is unknown, the rules for earlier Mendix versions apply.

### Icons

Set the icons used for showing when a requirement is satisfied and when it is not satisfied. Both icons are optional: without an icon, a requirement only shows its label. Without icons, the requirements differ only by color, which not every user can see. In that case, add another visual cue in your theme styles, like an icon through CSS on the **is-satisfied** and **not-satisfied** classes.

### Evaluation

Optionally store the result of requirements evaluation in an attribute. The attribute must be writable. Note that the evaluation is made in the client, which is inherently not secure. Always apply password requirement checks on the server as well.

### Visibility

Set the visibility of the password requirements like any other widget.

### Captions

To support multiple languages, the text in the widget can be changed and translated. Editable captions include 1) Heading, 2) Minimum length, 3) Require digit, 4) Require lowercase, 5) Require uppercase and 6) Require symbol.

### Accessibility

The requirements are rendered as a list that is labelled by the heading. When the heading caption is empty, the heading is left out and the list has no label, so place the widget where the context makes clear what the list is for. Each requirement includes a status text for screen readers, which is not shown on screen. Changes in the status of a requirement are announced while the user types. The status texts can be changed and translated in the "Screen readers" captions: 1) Satisfied and 2) Not satisfied.

## Usage

Follow these steps to add the widget to your Mendix project:

1. Download the Widget from the Mendix Marketplace in Studio Pro.
2. Insert the Widget in a page that handles password registration.
3. Configure the Widget.
4. Run the app and see the password requirements being evaluated when typing a new password.

## Styling

The widget can be styled through CSS in your project's theme styles.

-   **widget-password-requirements** defines the widget's wrapper element.
-   **all-satisfied** is added to the wrapper element when every enabled requirement is satisfied, **not-all-satisfied** when at least one is not.
-   **has-require-digit**, **has-require-mixed-case** and **has-require-symbol** are added to the wrapper element when the corresponding requirement is enabled.
-   **is-empty** is added to the wrapper element while the password is empty, so before the user typed anything or after clearing the input. The requirements are still evaluated, so the other classes are added as well.
-   **requirements-heading** defines the heading text. It is not rendered when the heading caption is empty.
-   **requirements-list** defines the list of requirements. The widget removes the list's default margin, padding and bullets.
-   **requirement-item** defines a single requirement in the list. Only enabled requirements are shown.
-   **require-minimum-length**, **require-digit**, **require-lowercase**, **require-uppercase** and **require-symbol** are added to the item of the corresponding requirement.
-   **is-satisfied** is added to an item when its requirement is satisfied, **not-satisfied** when it is not.
-   **requirement-icon** defines the icon of an item.
-   **requirement-label** defines the label of an item.
-   **requirement-status** defines the status text of an item for screen readers. It is visually hidden; keep it that way, or screen reader users hear the status twice.

For example, hide the requirements that are already satisfied:

```css
.widget-password-requirements .requirement-item.is-satisfied {
    display: none;
}
```

Or hide the satisfied and not satisfied icons until the user starts typing:

```css
.widget-password-requirements.is-empty .requirement-icon {
    visibility: hidden;
}
```

These CSS custom properties control the colors and spacing of the widget. Their defaults are defined on `:root`. Set them on `:root`, on the widget's class or on any element that contains the widget:

```
// Text color of the heading and of the requirements that are not satisfied. Default: #6b6b71
--widget-password-requirements-not-satisfied-color

// Text color of the requirements that are satisfied, and of the heading when all are. Default: #26a95f
--widget-password-requirements-satisfied-color

// Space below the widget. Default: 16px
--widget-password-requirements-margin-bottom

// Space between the icon and the label of a requirement. Default: 4px
--widget-password-requirements-item-gap
```

For example, use the colors of your theme:

```css
.widget-password-requirements {
    --widget-password-requirements-not-satisfied-color: var(--font-color-detail);
    --widget-password-requirements-satisfied-color: var(--brand-success);
}
```

The class name **password-requirements** and the custom properties `--not-satisfied-color` and `--satisfied-color` of version 1.0.0 still work, but are deprecated and will be removed in a future version. When a theme still sets the deprecated custom properties, they take precedence over the new ones.

## FAQ

### Can I get support for this widget?

E-mergo provides paid support through standard support contracts. For other scenarios, you can post your bugs or questions in the widget's GitHub repository.

### Can you add feature X?

Requests for additional features can be posted in the widget's GitHub repository. Depending on your own code samples and the availability of E-mergo developers your request may be considered and included.

## Changelog

#### 1.1.0 - Unreleased

-   Added status texts for screen readers, set in the _Satisfied_ and _Not satisfied_ captions under _Screen readers_. Changes in the status of a requirement are announced while the user types.
-   Added the **widget-password-requirements** class name and the CSS custom properties `--widget-password-requirements-not-satisfied-color`, `--widget-password-requirements-satisfied-color`, `--widget-password-requirements-margin-bottom` and `--widget-password-requirements-item-gap`.
-   Added the **has-require-digit**, **has-require-mixed-case** and **has-require-symbol** class names, added to the widget when the requirement is enabled.
-   Added the **is-empty** class name, added to the widget while the password is empty.
-   Added the design mode and structure mode previews, and Studio Pro warnings for a negative minimum length, a policy with every requirement turned off, and a _Minimum length_ caption that does not show the minimum length.
-   Added icons and tiles for the widget in the Studio Pro Toolbox, and moved the widget to the Authentication category.
-   Changed the requirement checks to count characters like the Mendix runtime. Only the 32 symbols that Mendix accepts count as a symbol. From Mendix 10.13, any Unicode digit and letter counts; in earlier versions only `0-9`, `a-z` and `A-Z`.
-   Changed the requirements to be rendered as a list (`ul` and `li` elements) that is labelled by the heading. Check theme styles that target the `div` elements of version 1.0.0.
-   Changed the icons to be optional.
-   Changed the heading to not be rendered when its caption is empty.
-   Changed the widget to have a bottom margin of 16px, set with `--widget-password-requirements-margin-bottom`.
-   Changed the evaluation attribute to only be written when the evaluation changes and the attribute is writable.
-   Deprecated the **password-requirements** class name and the `--not-satisfied-color` and `--satisfied-color` custom properties. They still work in this version.
-   Fixed the **require-digit**, **require-mixed-case** and **require-symbol** class names being added to the widget whatever the policy. They are no longer added to the widget; use the new **has-require-** class names instead.
-   Fixed an error when the _Evaluation_ attribute is not set.
-   Fixed errors while the password or the policy expressions are loading. The widget now renders once they are available.
-   Fixed only the first `%num%` in the _Minimum length_ caption being replaced.
-   Fixed screen readers announcing the file name of image icons.
-   Fixed the widget's package path in the package declaration.

#### 1.0.0 - 20251003 - Mendix 9.24.3

Initial release.
