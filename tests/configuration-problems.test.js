import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { getConfigurationProblems } from "../src/util/configuration-problems";

// Property values with every requirement enabled, as Studio Pro passes them to the editor config
const values = {
    requireNumCharacters: "12",
    requireDigit: "true",
    requireMixedCase: "true",
    requireSymbol: "true",
    labelNumCharacters: "%num% characters minimum",
    labelDigit: "1 number required",
    labelMixedCaseLower: "1 lowercase letter required",
    labelMixedCaseUpper: "1 uppercase letter required",
    labelSymbol: "1 special character required"
};

// Property values with every requirement turned off
const offValues = {
    ...values,
    requireNumCharacters: "0",
    requireDigit: "false",
    requireMixedCase: "false",
    requireSymbol: "false"
};

/**
 * Return the property of each problem, or "widget" for a problem of the whole widget
 *
 * @param  {Object} values Widget property values.
 * @return {String[]} Properties
 */
const problemProperties = values => getConfigurationProblems(values).map(({ property }) => property || "widget");

describe("getConfigurationProblems", () => {
    it("reports nothing for a valid configuration", () => {
        assert.deepEqual(getConfigurationProblems(values), []);
    });

    it("reports only warnings with a message", () => {
        const problems = getConfigurationProblems({ ...offValues, requireNumCharacters: "-1" });

        assert.ok(problems.length);
        for (const problem of problems) {
            assert.equal(problem.severity, "warning");
            assert.ok(problem.message);
        }
    });

    it("reports a negative minimum length", () => {
        assert.deepEqual(problemProperties({ ...values, requireNumCharacters: "-4" }), ["requireNumCharacters"]);
    });

    it("accepts a minimum length of 0", () => {
        assert.deepEqual(problemProperties({ ...values, requireNumCharacters: "0" }), []);
    });

    it("reports a policy with every requirement turned off", () => {
        assert.deepEqual(problemProperties(offValues), ["widget"]);
    });

    it("does not report a policy with a dynamic requirement", () => {
        assert.deepEqual(problemProperties({ ...offValues, requireSymbol: "$currentObject/RequireSymbol" }), []);
    });

    it("reports a caption without placeholder for a dynamic minimum length", () => {
        assert.deepEqual(
            problemProperties({
                ...values,
                requireNumCharacters: "$currentObject/MinLength",
                labelNumCharacters: "Long enough"
            }),
            ["labelNumCharacters"]
        );
    });

    it("reports a caption without placeholder that does not mention the literal minimum length", () => {
        assert.deepEqual(problemProperties({ ...values, labelNumCharacters: "8 characters minimum" }), [
            "labelNumCharacters"
        ]);
    });

    it("accepts a caption that mentions the literal minimum length", () => {
        assert.deepEqual(problemProperties({ ...values, labelNumCharacters: "12 characters minimum" }), []);
    });

    it("does not check the caption when the minimum length is turned off", () => {
        assert.deepEqual(problemProperties({ ...values, requireNumCharacters: "0", labelNumCharacters: "Long" }), []);
    });

    it("handles a missing caption", () => {
        assert.deepEqual(problemProperties({ ...values, labelNumCharacters: undefined }), ["labelNumCharacters"]);
    });
});
