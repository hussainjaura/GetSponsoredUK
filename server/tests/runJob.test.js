import { jest } from "@jest/globals";
import { runJob } from "../src/jobs/runJob.js";

function makeLog() {
  return { log: jest.fn(), error: jest.fn() };
}

describe("runJob", () => {
  it("returns the job result and logs one ok line", async () => {
    const log = makeLog();
    const result = await runJob("import-sponsors", async () => ({ rowsImported: 5 }), log);

    expect(result).toEqual({ rowsImported: 5 });
    expect(log.log).toHaveBeenCalledTimes(1);

    const line = JSON.parse(log.log.mock.calls[0][0]);
    expect(line).toMatchObject({ job: "import-sponsors", status: "ok", rowsImported: 5 });
    expect(typeof line.ms).toBe("number");
  });

  it("logs the failure and rethrows so lambda marks the run as failed", async () => {
    const log = makeLog();
    const job = async () => {
      throw new Error("gov.uk is down");
    };

    await expect(runJob("import-salary-rules", job, log)).rejects.toThrow("gov.uk is down");
    expect(log.log).not.toHaveBeenCalled();

    const line = JSON.parse(log.error.mock.calls[0][0]);
    expect(line).toMatchObject({ job: "import-salary-rules", status: "failed", error: "gov.uk is down" });
  });

  it("does not log anything before the job finishes", async () => {
    const log = makeLog();
    let finish;
    const pending = runJob("slow", () => new Promise((resolve) => (finish = resolve)), log);

    expect(log.log).not.toHaveBeenCalled();
    finish({});
    await pending;
    expect(log.log).toHaveBeenCalledTimes(1);
  });
});
