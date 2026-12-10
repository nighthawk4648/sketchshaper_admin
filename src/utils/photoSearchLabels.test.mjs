import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { outcomeLabel, outcomeSummary, kindBadge } from "./photoSearchLabels.js";

describe("outcomeLabel", () => {
  it("names each outcome for the table", () => {
    assert.equal(outcomeLabel("results"), "Results");
    assert.equal(outcomeLabel("not_in_catalog"), "We don't have");
    assert.equal(outcomeLabel("no_match"), "No match");
  });
});

describe("outcomeSummary", () => {
  it("lists the three outcomes and counts missing ones as 0", () => {
    const outcomes = [{ outcome: "no_match", count: 3 }, { outcome: "results", count: 14 }];
    assert.equal(outcomeSummary(outcomes), "Results 14 · Not in catalogue 0 · No match 3");
    assert.equal(outcomeSummary(), "Results 0 · Not in catalogue 0 · No match 0");
  });
});

describe("kindBadge", () => {
  it("gives a badge only for missing and off-topic guesses", () => {
    assert.equal(kindBadge("missing"), "not in catalogue");
    assert.equal(kindBadge("off"), "off-topic");
    assert.equal(kindBadge("have"), null);
  });
});
