// runs a scheduled job and logs one json line so cloudwatch can search and alarm on it:
export async function runJob(name, job, log = console) {
  const started = Date.now();

  try {
    const result = await job();
    log.log(JSON.stringify({ job: name, status: "ok", ms: Date.now() - started, ...result }));
    return result;
  } catch (err) {
    log.error(JSON.stringify({ job: name, status: "failed", ms: Date.now() - started, error: err.message }));
    // rethrows so the lambda run is marked failed and eventbridge can retry it:
    throw err;
  }
}
