import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { areAllSatisfied, evaluateRequirements } from "../src/util/password-requirements";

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

        it("counts any character that is not an ASCII letter or digit as a symbol", () => {
            for (const symbol of ["!", "@", "#", "-", "_", " ", "€", "\n"]) {
                assert.equal(satisfiedByKey(`abc${symbol}`).symbol, true, JSON.stringify(symbol));
            }
            assert.equal(satisfiedByKey("abcABC123").symbol, false);
        });

        // Current behavior: character classes are ASCII only. Update these tests when that changes.
        it("treats accented letters as symbols, not as letters", () => {
            assert.deepEqual(satisfiedByKey("é"), {
                "minimum-length": false,
                digit: false,
                lowercase: false,
                uppercase: false,
                symbol: true
            });
            assert.equal(satisfiedByKey("Ü").uppercase, false);
        });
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
