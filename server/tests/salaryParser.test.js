import { parseSalary, saysCompetitive } from "../src/services/salaryParser.service.js";

describe("parseSalary", () => {
  it("reads plain yearly salaries", () => {
    expect(parseSalary("Salary: £30,000 per annum")).toMatchObject({ min: 30000, max: null, period: "year", annual: 30000 });
    expect(parseSalary("£30k")).toMatchObject({ min: 30000, annual: 30000 });
    expect(parseSalary("30000")).toMatchObject({ min: 30000, annual: 30000 });
  });

  it("uses the lower end of a range", () => {
    expect(parseSalary("£28,000 - £32,000 a year")).toMatchObject({ min: 28000, max: 32000, annual: 28000 });
    expect(parseSalary("£28k to £32k")).toMatchObject({ min: 28000, max: 32000 });
    expect(parseSalary("Pay: £28-32k")).toMatchObject({ min: 28000, max: 32000, annual: 28000 });
  });

  it("turns hourly and daily rates into a yearly figure and says how", () => {
    const hourly = parseSalary("£15/hour");
    expect(hourly).toMatchObject({ period: "hour", annual: 29250 });
    expect(hourly.assumption).toMatch(/37.5 hours a week/);

    expect(parseSalary("£15.50 per hour")).toMatchObject({ annual: 30225 });
    expect(parseSalary("£400 per day")).toMatchObject({ period: "day", annual: 104000 });
    expect(parseSalary("£2,500 per month")).toMatchObject({ period: "month", annual: 30000 });
  });

  it("flags pro rata and part time", () => {
    expect(parseSalary("£30,000 pro rata, part-time 3 days")).toMatchObject({ proRata: true, partTime: true });
    expect(parseSalary("£30,000")).toMatchObject({ proRata: false, partTime: false });
  });

  it("picks the salary line over a bonus mentioned first", () => {
    const ad = "Get a £500 welcome voucher!\nSalary: £35,000 per annum\nBonus up to £2,000";
    expect(parseSalary(ad)).toMatchObject({ min: 35000 });
  });

  it("ignores bare numbers that aren't about pay", () => {
    expect(parseSalary("We have 25000 customers across 40 countries and growing fast.")).toBeNull();
  });

  it("returns null when there is no number", () => {
    expect(parseSalary("Competitive salary plus benefits")).toBeNull();
    expect(parseSalary("")).toBeNull();
  });
});

describe("saysCompetitive", () => {
  it("spots ads that hide the salary", () => {
    expect(saysCompetitive("Salary: Competitive")).toBe(true);
    expect(saysCompetitive("DOE")).toBe(true);
    expect(saysCompetitive("£30,000")).toBe(false);
  });
});
