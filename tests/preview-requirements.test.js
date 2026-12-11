import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { getPreviewRequirements, parseStaticBoolean, parseStaticInteger } from "../src/util/preview-requirements";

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

describe("parseStaticBoolean", () => {
    it("parses literal booleans, ignoring case and surrounding whitespace", () => {
        assert.equal(parseStaticBoolean("true"), true);
        assert.equal(parseStaticBoolean("false"), false);
        assert.equal(parseStaticBoolean(" True "), true);
        assert.equal(parseStaticBoolean("FALSE\n"), false);
    });

    it("returns undefined for other expressions", () => {
        for (const expression of ["$currentObject/RequireDigit", "not(false)", "true and false", "", undefined, null]) {
            assert.equal(parseStaticBoolean(expression), undefined, JSON.stringify(expression));
        }
    });
});

describe("parseStaticInteger", () => {
    it("parses literal integers, ignoring surrounding whitespace", () => {
        assert.equal(parseStaticInteger("12"), 12);
        assert.equal(parseStaticInteger(" 0 "), 0);
        assert.equal(parseStaticInteger("-1"), -1);
    });

    it("returns undefined for other expressions", () => {
        for (const expression of ["$currentObject/MinLength", "8 + 4", "12.5", "", undefined, null]) {
            assert.equal(parseStaticInteger(expression), undefined, JSON.stringify(expression));
        }
    });
});

describe("getPreviewRequirements", () => {
    it("returns every enabled requirement in display order, with its label", () => {
        assert.deepEqual(getPreviewRequirements(values), [
            { key: "minimum-length", label: "12 characters minimum", dynamic: false },
            { key: "digit", label: "1 number required", dynamic: false },
            { key: "lowercase", label: "1 lowercase letter required", dynamic: false },
            { key: "uppercase", label: "1 uppercase letter required", dynamic: false },
            { key: "symbol", label: "1 special character required", dynamic: false }
        ]);
    });

    it("leaves out requirements that are literally disabled", () => {
        const keys = getPreviewRequirements({
            ...values,
            requireNumCharacters: "0",
            requireDigit: "false",
            requireMixedCase: "false"
        }).map(({ key }) => key);
        assert.deepEqual(keys, ["symbol"]);
    });

    it("leaves out a negative minimum length", () => {
        const keys = getPreviewRequirements({ ...values, requireNumCharacters: "-1" }).map(({ key }) => key);
        assert.equal(keys.includes("minimum-length"), false);
    });

    it("returns nothing when every requirement is disabled", () => {
        assert.deepEqual(
            getPreviewRequirements({
                ...values,
                requireNumCharacters: "0",
                requireDigit: "false",
                requireMixedCase: "false",
                requireSymbol: "false"
            }),
            []
        );
    });

    it("shows requirements with a dynamic expression, marked as dynamic", () => {
        const requirements = getPreviewRequirements({
            ...values,
            requireDigit: "$currentObject/RequireDigit",
            requireMixedCase: "$currentObject/RequireMixedCase"
        });
        const dynamicKeys = requirements.filter(({ dynamic }) => dynamic).map(({ key }) => key);
        assert.deepEqual(dynamicKeys, ["digit", "lowercase", "uppercase"]);
    });

    it("shows n in place of a dynamic minimum length", () => {
        const [minimumLength] = getPreviewRequirements({ ...values, requireNumCharacters: "$currentObject/MinLength" });
        assert.deepEqual(minimumLength, { key: "minimum-length", label: "n characters minimum", dynamic: true });
    });

    it("returns an empty label for a missing caption", () => {
        const requirements = getPreviewRequirements({ ...values, labelDigit: "" });
        assert.equal(requirements.find(({ key }) => "digit" === key).label, "");
    });
});
