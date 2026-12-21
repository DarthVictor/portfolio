import { describe, expect, it } from "vitest";

import { experience } from "../../src/data/homepage";
import { getHighlightAnchor, headlineFacts } from "../../src/data/styles";

const highlights = experience.flatMap((item) => [...item.highlights]);

describe("headlineFacts", () => {
    it("backs every fact with evidence in exactly one experience highlight", () => {
        for (const fact of headlineFacts.filter((fact) => fact.evidence)) {
            const matches = highlights.filter((highlight) =>
                highlight.includes(fact.evidence ?? ""),
            );

            expect(matches, fact.value).toHaveLength(1);
            expect(getHighlightAnchor(matches[0] ?? "")).toBe(fact.anchor);
        }
    });

    it("uses unique anchors", () => {
        const anchors = headlineFacts.map((fact) => fact.anchor);

        expect(new Set(anchors).size).toBe(anchors.length);
    });
});
