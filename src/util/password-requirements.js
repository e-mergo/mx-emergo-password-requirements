/**
 * Evaluate a password against the password policy
 *
 * Returns every requirement, including the ones that are not required by the policy.
 *
 * @since 1.1.0
 *
 * @param  {String}  input                    Password to evaluate.
 * @param  {Object}  options                  Password policy.
 * @param  {Number}  options.minLength        Minimum number of characters. 0 disables the requirement.
 * @param  {Boolean} options.requireDigit     Whether a digit is required.
 * @param  {Boolean} options.requireMixedCase Whether both a lowercase and an uppercase letter are required.
 * @param  {Boolean} options.requireSymbol    Whether a symbol is required.
 * @return {Object[]} Requirements, each with `key`, `required` and `satisfied`.
 */
export function evaluateRequirements(input, { minLength, requireDigit, requireMixedCase, requireSymbol }) {
    const password = input || "";

    return [
        {
            key: "minimum-length",
            required: minLength > 0,
            satisfied: password.length >= minLength
        },
        {
            key: "digit",
            required: !!requireDigit,
            satisfied: /[0-9]/.test(password)
        },
        {
            key: "lowercase",
            required: !!requireMixedCase,
            satisfied: /[a-z]/.test(password)
        },
        {
            key: "uppercase",
            required: !!requireMixedCase,
            satisfied: /[A-Z]/.test(password)
        },
        {
            key: "symbol",
            required: !!requireSymbol,
            // Any character that is not an ASCII letter or digit
            satisfied: /[^0-9a-zA-Z]/.test(password)
        }
    ];
}

/**
 * Check whether all required requirements are satisfied
 *
 * @since 1.1.0
 *
 * @param  {Object[]} requirements Requirements as returned by `evaluateRequirements()`.
 * @return {Boolean} Whether every required requirement is satisfied.
 */
export function areAllSatisfied(requirements) {
    return requirements.filter(requirement => requirement.required).every(requirement => requirement.satisfied);
}
