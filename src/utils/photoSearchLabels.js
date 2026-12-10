const OUTCOMES = {
  results: { row: "Results", stat: "Results" },
  not_in_catalog: { row: "We don't have", stat: "Not in catalogue" },
  no_match: { row: "No match", stat: "No match" },
};

const KIND_BADGES = { missing: "not in catalogue", off: "off-topic" };

export const outcomeLabel = (outcome) => OUTCOMES[outcome]?.row || outcome;

// "Results 5 · Not in catalogue 2 · No match 1" (missing outcomes count as 0)
export const outcomeSummary = (outcomes = []) =>
  Object.entries(OUTCOMES)
    .map(([key, { stat }]) => `${stat} ${outcomes.find((o) => o.outcome === key)?.count || 0}`)
    .join(" · ");

// Small badge next to the guess; none for "have"
export const kindBadge = (kind) => KIND_BADGES[kind] || null;
