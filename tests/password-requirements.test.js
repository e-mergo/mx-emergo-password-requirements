import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
    SYMBOLS,
    areAllSatisfied,
    evaluateRequirements,
    formatMinimumLengthLabel,
    usesUnicodeCharacters
} from "../src/util/password-requirements";

// Policy with every requirement enabled
const fullPolicy = { minLength: 12, requireDigit: true, requireMixedCase: true, requireSymbol: true };

// Policy with every requirement disabled
const emptyPolicy = { minLength: 0, requireDigit: false, requireMixedCase: false, requireSymbol: false };

/**
 * Return the satisfied state per requirement key
 *
 * @param  {String} input  Password to evaluate.
 * @param  {Object} policy Password policy.
 * @return {Object} Satisfied state by requirement key
 */
const satisfiedByKey = (input, policy = fullPolicy) =>
    Object.fromEntries(evaluateRequirements(input, policy).map(({ key, satisfied }) => [key, satisfied]));

/**
 * Return the required state per requirement key
 *
 * @param  {Object} policy Password policy.
 * @return {Object} Required state by requirement key
 */
const requiredByKey = policy =>
    Object.fromEntries(evaluateRequirements("", policy).map(({ key, required }) => [key, required]));

describe("evaluateRequirements", () => {
    it("returns every requirement in display order", () => {
        assert.deepEqual(
            evaluateRequirements("", emptyPolicy).map(({ key }) => key),
            ["minimum-length", "digit", "lowercase", "uppercase", "symbol"]
        );
    });

    it("returns every requirement, also when it is not required", () => {
        assert.equal(evaluateRequirements("", emptyPolicy).length, 5);
    });

    it("marks requirements as required according to the policy", () => {
        assert.deepEqual(requiredByKey(fullPolicy), {
            "minimum-length": true,
            digit: true,
            lowercase: true,
            uppercase: true,
            symbol: true
        });
        assert.deepEqual(requiredByKey(emptyPolicy), {
            "minimum-length": false,
            digit: false,
            lowercase: false,
            uppercase: false,
            symbol: false
        });
    });

    it("applies mixed case to both the lowercase and the uppercase requirement", () => {
        const required = requiredByKey({ ...emptyPolicy, requireMixedCase: true });
        assert.equal(required.lowercase, true);
        assert.equal(required.uppercase, true);
        assert.equal(required.digit, false);
    });

    it("converts truthy and falsy policy values to booleans", () => {
        const required = requiredByKey({
            minLength: 0,
            requireDigit: 1,
            requireMixedCase: undefined,
            requireSymbol: null
        });
        assert.equal(required.digit, true);
        assert.equal(required.lowercase, false);
        assert.equal(required.symbol, false);
    });

    describe("minimum length", () => {
        it("is not required for a minimum length of 0 or less", () => {
            assert.equal(requiredByKey({ ...emptyPolicy, minLength: 0 })["minimum-length"], false);
            assert.equal(requiredByKey({ ...emptyPolicy, minLength: -1 })["minimum-length"], false);
        });

        it("is satisfied from the minimum length on", () => {
            const policy = { ...emptyPolicy, minLength: 3 };
            assert.equal(satisfiedByKey("ab", policy)["minimum-length"], false);
            assert.equal(satisfiedByKey("abc", policy)["minimum-length"], true);
            assert.equal(satisfiedByKey("abcd", policy)["minimum-length"], true);
        });

        it("counts spaces as characters", () => {
            assert.equal(satisfiedByKey("   ", { ...emptyPolicy, minLength: 3 })["minimum-length"], true);
        });
    });

    describe("character classes", () => {
        it("satisfies nothing but the minimum length of 0 for an empty password", () => {
            assert.deepEqual(satisfiedByKey("", emptyPolicy), {
                "minimum-length": true,
                digit: false,
                lowercase: false,
                uppercase: false,
                symbol: false
            });
        });

        it("detects a digit anywhere in the password", () => {
            assert.equal(satisfiedByKey("1abc").digit, true);
            assert.equal(satisfiedByKey("ab1c").digit, true);
            assert.equal(satisfiedByKey("abc1").digit, true);
            assert.equal(satisfiedByKey("abc").digit, false);
        });

        it("detects lowercase and uppercase letters separately", () => {
            assert.equal(satisfiedByKey("abc").lowercase, true);
            assert.equal(satisfiedByKey("abc").uppercase, false);
            assert.equal(satisfiedByKey("ABC").lowercase, false);
            assert.equal(satisfiedByKey("ABC").uppercase, true);
            assert.equal(satisfiedByKey("aB").lowercase, true);
            assert.equal(satisfiedByKey("aB").uppercase, true);
        });

        it("counts every character of the Mendix symbol list as a symbol", () => {
            for (const symbol of SYMBOLS) {
                assert.equal(satisfiedByKey(`abc${symbol}`).symbol, true, JSON.stringify(symbol));
            }
        });

        it("counts all ASCII punctuation, except the space, as a symbol", () => {
            const punctuation = Array.from({ length: 0x7f - 0x20 }, (_, index) => String.fromCharCode(0x20 + index))
                .filter(char => /[^0-9a-zA-Z]/.test(char))
                .join("");
            assert.equal(SYMBOLS.length, 32);
            assert.equal([...SYMBOLS].sort().join(""), [...punctuation.replace(" ", "")].sort().join(""));
        });

        it("does not count other characters as a symbol", () => {
            for (const char of [" ", "\t", "\n", "€", "£", "§", "é", "ß", "¿", "😀"]) {
                assert.equal(satisfiedByKey(`abc${char}`).symbol, false, JSON.stringify(char));
            }
            assert.equal(satisfiedByKey("abcABC123").symbol, false);
        });

        describe("with ASCII characters (Mendix 9)", () => {
            it("does not count accented letters as letters", () => {
                assert.deepEqual(satisfiedByKey("éÜ"), {
                    "minimum-length": false,
                    digit: false,
                    lowercase: false,
                    uppercase: false,
                    symbol: false
                });
            });

            it("does not count non-ASCII digits as digits", () => {
                assert.equal(satisfiedByKey("٣").digit, false);
                assert.equal(satisfiedByKey("３").digit, false);
            });

            it("is the default", () => {
                assert.equal(satisfiedByKey("é").lowercase, false);
                assert.equal(satisfiedByKey("é", { ...fullPolicy, unicodeCharacters: false }).lowercase, false);
            });
        });

        describe("with Unicode characters (Mendix 10.13 and later)", () => {
            const unicodePolicy = { ...fullPolicy, unicodeCharacters: true };

            it("counts accented and non-Latin letters as letters", () => {
                for (const lower of ["é", "ü", "ß", "ø", "σ", "я"]) {
                    assert.equal(satisfiedByKey(lower, unicodePolicy).lowercase, true, lower);
                    assert.equal(satisfiedByKey(lower, unicodePolicy).uppercase, false, lower);
                }
                for (const upper of ["É", "Ü", "Ø", "Σ", "Я"]) {
                    assert.equal(satisfiedByKey(upper, unicodePolicy).uppercase, true, upper);
                    assert.equal(satisfiedByKey(upper, unicodePolicy).lowercase, false, upper);
                }
            });

            it("still counts ASCII letters and digits", () => {
                assert.deepEqual(satisfiedByKey("aB1!", unicodePolicy), {
                    "minimum-length": false,
                    digit: true,
                    lowercase: true,
                    uppercase: true,
                    symbol: true
                });
            });

            it("counts non-ASCII decimal digits as digits", () => {
                assert.equal(satisfiedByKey("٣", unicodePolicy).digit, true);
                assert.equal(satisfiedByKey("３", unicodePolicy).digit, true);
            });

            it("does not count letters without case as lowercase or uppercase", () => {
                assert.equal(satisfiedByKey("中", unicodePolicy).lowercase, false);
                assert.equal(satisfiedByKey("中", unicodePolicy).uppercase, false);
            });

            it("does not count characters outside the Basic Multilingual Plane, like Java", () => {
                // Mathematical bold capital A and digit one
                assert.equal(satisfiedByKey("\u{1d400}", unicodePolicy).uppercase, false);
                assert.equal(satisfiedByKey("\u{1d7cf}", unicodePolicy).digit, false);
            });

            it("does not normalize combining accents", () => {
                // "e" followed by a combining acute accent: the "e" counts, and the length is 2
                const decomposed = "é";
                assert.equal(satisfiedByKey(decomposed, unicodePolicy).lowercase, true);
                assert.equal(satisfiedByKey(decomposed, { ...unicodePolicy, minLength: 2 })["minimum-length"], true);
            });
        });
    });

    it("counts the length in UTF-16 code units, like Java", () => {
        assert.equal(satisfiedByKey("😀", { ...emptyPolicy, minLength: 2 })["minimum-length"], true);
    });

    it("satisfies every requirement for a strong password", () => {
        assert.deepEqual(satisfiedByKey("Correct-Horse-7"), {
            "minimum-length": true,
            digit: true,
            lowercase: true,
            uppercase: true,
            symbol: true
        });
    });

    it("treats a missing password as an empty password", () => {
        assert.deepEqual(evaluateRequirements(undefined, fullPolicy), evaluateRequirements("", fullPolicy));
        assert.deepEqual(evaluateRequirements(null, fullPolicy), evaluateRequirements("", fullPolicy));
    });
});

describe("usesUnicodeCharacters", () => {
    it("is false for Mendix 9", () => {
        assert.equal(usesUnicodeCharacters("9.24.3.8044"), false);
        assert.equal(usesUnicodeCharacters("9.24.44.121539"), false);
    });

    it("is false for Mendix 10 before 10.13", () => {
        assert.equal(usesUnicodeCharacters("10.0.0.12345"), false);
        assert.equal(usesUnicodeCharacters("10.6.0.23934"), false);
        assert.equal(usesUnicodeCharacters("10.6.25.81338"), false);
        assert.equal(usesUnicodeCharacters("10.12.0.38909"), false);
        assert.equal(usesUnicodeCharacters("10.12.99.99999"), false);
    });

    it("is true from Mendix 10.13 on", () => {
        assert.equal(usesUnicodeCharacters("10.13.0.1"), true);
        assert.equal(usesUnicodeCharacters("10.13.0.41393"), true);
        assert.equal(usesUnicodeCharacters("10.15.0.46408"), true);
        assert.equal(usesUnicodeCharacters("10.17.9.99999"), true);
        assert.equal(usesUnicodeCharacters("10.18.3.58900"), true);
        assert.equal(usesUnicodeCharacters("10.24.28.129343"), true);
    });

    it("is true for Mendix 11 and later, also without a build number", () => {
        assert.equal(usesUnicodeCharacters("11.0.0"), true);
        assert.equal(usesUnicodeCharacters("11.17.0"), true);
        assert.equal(usesUnicodeCharacters("12.1.0"), true);
    });

    it("is false for an unknown version", () => {
        for (const version of [undefined, null, "", "11", "abc", "x.y.z"]) {
            assert.equal(usesUnicodeCharacters(version), false, JSON.stringify(version));
        }
    });
});

describe("formatMinimumLengthLabel", () => {
    it("fills in the minimum length", () => {
        assert.equal(formatMinimumLengthLabel("%num% characters minimum", 12), "12 characters minimum");
        assert.equal(formatMinimumLengthLabel("Minstens %num% karakters", 8), "Minstens 8 karakters");
    });

    it("fills in a text in place of the minimum length", () => {
        assert.equal(formatMinimumLengthLabel("%num% characters minimum", "n"), "n characters minimum");
    });

    it("fills in every placeholder", () => {
        assert.equal(formatMinimumLengthLabel("%num% characters (at least %num%)", 12), "12 characters (at least 12)");
    });

    it("inserts the value literally", () => {
        assert.equal(formatMinimumLengthLabel("%num% characters minimum", "$&"), "$& characters minimum");
    });

    it("keeps a label without placeholder", () => {
        assert.equal(formatMinimumLengthLabel("Long enough", 12), "Long enough");
    });

    it("returns an empty label for a missing label", () => {
        assert.equal(formatMinimumLengthLabel(undefined, 12), "");
        assert.equal(formatMinimumLengthLabel(null, 12), "");
    });
});

describe("areAllSatisfied", () => {
    it("is true when nothing is required", () => {
        assert.equal(areAllSatisfied(evaluateRequirements("", emptyPolicy)), true);
    });

    it("is false when any required requirement is not satisfied", () => {
        assert.equal(areAllSatisfied(evaluateRequirements("Correct-Horse", fullPolicy)), false);
        assert.equal(areAllSatisfied(evaluateRequirements("correct-horse-7", fullPolicy)), false);
        assert.equal(areAllSatisfied(evaluateRequirements("Short-7", fullPolicy)), false);
    });

    it("is true when every required requirement is satisfied", () => {
        assert.equal(areAllSatisfied(evaluateRequirements("Correct-Horse-7", fullPolicy)), true);
    });

    it("ignores requirements that are not required", () => {
        assert.equal(areAllSatisfied(evaluateRequirements("abc", { ...emptyPolicy, minLength: 3 })), true);
    });

    it("is true for an empty list", () => {
        assert.equal(areAllSatisfied([]), true);
    });
});
