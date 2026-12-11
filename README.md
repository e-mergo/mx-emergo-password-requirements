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
-   **Digits and letters in Mendix 10.18 and later**: any Unicode digit and letter counts, so `é` counts as a lowercase letter and `É` as an uppercase letter.
-   **Digits and letters in earlier Mendix versions**: only `0-9`, `a-z` and `A-Z` count. Accented letters like `é` do not count as a letter.
-   **Length**: characters outside the Basic Multilingual Plane, like most emoji, count as two characters.

The widget reads the Mendix version from the running app. When the version is unknown, the rules for earlier Mendix versions apply.

### Icons

Set the icons used for showing when a requirement is satisfied and when it is not satisfied.

### Evaluation

Optionally store the result of requirements evaluation in an attribute. The attribute must be writable. Note that the evaluation is made in the client, which is inherently not secure. Always apply password requirement checks on the server as well.

### Visibility

Set the visibility of the password requirements like any other widget.

### Captions

To support multiple languages, the text in the widget can be changed and translated. Editable captions include 1) Heading, 2) Minimum length, 3) Require digit, 4) Require lowercase, 5) Require uppercase and 6) Require symbol.

### Accessibility

The requirements are rendered as a list that is labelled by the heading. Each requirement includes a status text for screen readers, which is not shown on screen. Changes in the status of a requirement are announced while the user types. The status texts can be changed and translated in the "Screen readers" captions: 1) Satisfied and 2) Not satisfied.

## Usage

Follow these steps to add the widget to your Mendix project:

1. Download the Widget from the Mendix Marketplace in Studio Pro.
2. Insert the Widget in a page that handles password registration.
3. Configure the Widget.
4. Run the app and see the password requirements being evaluated when typing a new password.

## Styling

The widget is configured with custom styling. The widget can be styled through CSS in your project's theme styles.

-   'widget-password-requirements' is the class name of the widget. The previous class name 'password-requirements' is deprecated and will be removed in a future version.
-   'all-satisfied' or 'not-all-satisfied' is the class name of the widget when all requirements are evaluated.
-   'has-require-digit', 'has-require-mixed-case' and 'has-require-symbol' are the class names of the widget when the corresponding requirement is enabled.
-   'requirements-heading' is the class name of the heading text.
-   'requirements-list' is the class name of the list of requirements.
-   'requirement-item' is the class name of a single requirement.
-   'requirement-icon' is the class name of the icon of a single requirement.
-   'requirement-label' is the class name of the label of a single requirement.
-   'requirement-status' is the class name of the visually hidden status text of a single requirement.
-   'is-satisfied' or 'not-satisfied' is the class name of an evaluated single requirement.

Some CSS custom properties are defined on `:root` to allow for more detailed control over widget styling. Set them on `:root`, on the widget's class or on any element that contains the widget.

-   '--widget-password-requirements-not-satisfied-color' contains the text color for one requirement or all requirements that are not satisfied. Default: `#6b6b71`.
-   '--widget-password-requirements-satisfied-color' contains the text color for one requirement or all requirements that are satisfied. Default: `#26a95f`.
-   '--widget-password-requirements-margin-bottom' contains the space below the widget. Default: `16px`.
-   '--widget-password-requirements-item-gap' contains the space between the icon and the label of a requirement. Default: `4px`.

The previous custom properties '--not-satisfied-color' and '--satisfied-color' are deprecated and will be removed in a future version. When a theme still sets them, they take precedence over the new properties.

## FAQ

### Can I get support for this widget?

E-mergo provides paid support through standard support contracts. For other scenarios, you can post your bugs or questions in the widget's GitHub repository.

### Can you add feature X?

Requests for additional features can be posted in the widget's GitHub repository. Depending on your own code samples and the availability of E-mergo developers your request may be considered and included.

## Changelog

#### 1.0.0 - 20251003 - Mendix 9.24.3

Initial release.
