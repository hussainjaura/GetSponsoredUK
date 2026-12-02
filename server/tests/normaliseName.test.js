import normaliseName from "../src/utils/normaliseName.js";

describe("normaliseName", () => {
  it.each([
    ["Barclays Bank UK PLC", "barclays bank uk"],
    ["ACME LTD", "acme"],
    ["Acme Limited", "acme"],
    ["Acme Ltd.", "acme"],
    ["Smith & Jones LLP", "smith and jones"],
    ["Smith and Jones", "smith and jones"],
    ["  Deloitte   LLP  ", "deloitte"],
    ["McDonald's Restaurants Limited", "mcdonalds restaurants"],
    ["McDonald’s Restaurants Ltd", "mcdonalds restaurants"],
    ["The Royal Bank of Scotland plc", "royal bank of scotland"],
    ["Nestlé UK Ltd", "nestle uk"],
    ["A.B.C. Services (UK) Ltd", "a b c services uk"],
    ["Ocado Group plc limited", "ocado group"],
    ["Limited Edition Ltd", "limited edition"],
    ["Tesco-Stores Ltd", "tesco stores"],
  ])("normalises %p to %p", (input, expected) => {
    expect(normaliseName(input)).toBe(expected);
  });

  it("keeps a name that is only a suffix word", () => {
    expect(normaliseName("Limited")).toBe("limited");
  });

  it("keeps the word the when it is the whole name", () => {
    expect(normaliseName("The")).toBe("the");
  });

  it("returns an empty string for missing or non string input", () => {
    expect(normaliseName(undefined)).toBe("");
    expect(normaliseName(null)).toBe("");
    expect(normaliseName(42)).toBe("");
    expect(normaliseName("   ")).toBe("");
  });

  it("gives the same result for names written differently", () => {
    expect(normaliseName("H&M Hennes & Mauritz UK Limited")).toBe(
      normaliseName("h and m hennes and mauritz uk ltd")
    );
  });
});
