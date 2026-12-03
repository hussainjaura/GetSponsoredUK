import { jest } from "@jest/globals";
import { runImport, saveSponsors } from "../src/jobs/importSponsors.js";

const HEADER = "Organisation Name,Town/City,County,Type & Rating,Route\n";

// builds a csv with n made up sponsors:
function makeCsv(n) {
  let csv = HEADER;
  for (let i = 0; i < n; i++) {
    csv += `Company ${i} Ltd,London,,Worker (A rating),Skilled Worker\n`;
  }
  return csv;
}

// fake prisma that records what the job asks it to do:
function makeFakeDb() {
  const tx = {
    sponsor: { deleteMany: jest.fn(), createMany: jest.fn() },
  };
  return {
    tx,
    $transaction: jest.fn(async (fn) => fn(tx)),
    import: {
      create: jest.fn(async ({ data }) => ({ ...data, importedAt: new Date("2026-12-03") })),
    },
  };
}

function fakeFetch(body, ok = true) {
  return jest.fn(async () => ({ ok, status: ok ? 200 : 500, text: async () => body }));
}

describe("saveSponsors", () => {
  it("clears the table and inserts in batches of 5000", async () => {
    const db = makeFakeDb();
    const sponsors = Array.from({ length: 12001 }, (_, i) => ({ organisationName: `c${i}` }));

    await saveSponsors(db, sponsors);

    expect(db.tx.sponsor.deleteMany).toHaveBeenCalledTimes(1);
    const sizes = db.tx.sponsor.createMany.mock.calls.map(([arg]) => arg.data.length);
    expect(sizes).toEqual([5000, 5000, 2001]);
  });
});

describe("runImport", () => {
  const getCsvUrl = async () => "https://example.com/register.csv";

  it("downloads, saves and records the import", async () => {
    const db = makeFakeDb();
    const fetchFn = fakeFetch(makeCsv(1500));

    const result = await runImport({ db, fetchFn, getCsvUrl });

    expect(fetchFn).toHaveBeenCalledWith("https://example.com/register.csv");
    expect(result.rowsImported).toBe(1500);
    expect(db.import.create).toHaveBeenCalledWith({
      data: { source: "https://example.com/register.csv", rowsImported: 1500 },
    });
  });

  it("refuses to wipe the table when the csv is suspiciously small", async () => {
    const db = makeFakeDb();

    await expect(runImport({ db, fetchFn: fakeFetch(makeCsv(10)), getCsvUrl })).rejects.toThrow(
      /not replacing/
    );
    expect(db.$transaction).not.toHaveBeenCalled();
  });

  it("throws when the download fails", async () => {
    const db = makeFakeDb();

    await expect(runImport({ db, fetchFn: fakeFetch("", false), getCsvUrl })).rejects.toThrow(
      /could not download/
    );
    expect(db.import.create).not.toHaveBeenCalled();
  });
});
