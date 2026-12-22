import { jest } from "@jest/globals";
import { createLookupQueue } from "../src/content/lookupQueue.js";

// lets the promises inside the queue settle:
async function settle() {
  for (let i = 0; i < 20; i += 1) {
    await Promise.resolve();
  }
}

beforeEach(() => {
  jest.useFakeTimers();
});

afterEach(() => {
  jest.useRealTimers();
});

test("only runs a couple of lookups at once", async () => {
  const finish = [];
  const ask = jest.fn(() => new Promise((resolve) => finish.push(resolve)));
  const lookup = createLookupQueue({ ask, maxActive: 2 });

  ["Monzo", "Barclays", "Admiral"].forEach(lookup);
  expect(ask).toHaveBeenCalledTimes(2);

  finish[0]({ status: "green" });
  await settle();
  expect(ask).toHaveBeenCalledTimes(3);
});

test("jobs from the same company share one lookup", async () => {
  const ask = jest.fn().mockResolvedValue({ status: "green" });
  const lookup = createLookupQueue({ ask });

  const results = await Promise.all([lookup("Monzo"), lookup("monzo")]);
  expect(ask).toHaveBeenCalledTimes(1);
  expect(results[1].status).toBe("green");
});

test("waits for the next minute once the limit is used up", async () => {
  const ask = jest.fn().mockResolvedValue({ status: "red" });
  const lookup = createLookupQueue({ ask, maxPerMinute: 2 });

  ["Monzo", "Barclays", "Admiral"].forEach(lookup);
  await settle();
  expect(ask).toHaveBeenCalledTimes(2);

  jest.advanceTimersByTime(60 * 1000);
  await settle();
  expect(ask).toHaveBeenCalledTimes(3);
});

test("saved answers don't use up the limit", async () => {
  const ask = jest.fn().mockResolvedValue({ status: "green", fromCache: true });
  const lookup = createLookupQueue({ ask, maxActive: 1, maxPerMinute: 1 });

  ["Monzo", "Barclays", "Admiral"].forEach(lookup);
  await settle();
  expect(ask).toHaveBeenCalledTimes(3);
});
