const MINUTE_MS = 60 * 1000;

// a job list can hold dozens of companies, so this asks about a few at a time
// and stays under the api's limit of 60 searches a minute:
export function createLookupQueue({ ask, maxActive = 2, maxPerMinute = 40, now = Date.now }) {
  const pending = new Map();
  const waiting = [];
  let recent = [];
  let active = 0;
  let timer = null;

  async function run({ companyName, key, resolve }) {
    const call = { at: now() };
    recent.push(call);
    active += 1;

    const result = await ask(companyName);
    // saved answers never reached the api, so they don't count towards the limit:
    if (result.fromCache) {
      recent = recent.filter((item) => item !== call);
    }
    active -= 1;
    pending.delete(key);
    resolve(result);
    runNext();
  }

  function runNext() {
    recent = recent.filter((call) => now() - call.at < MINUTE_MS);

    while (waiting.length && active < maxActive && recent.length < maxPerMinute) {
      run(waiting.shift());
    }

    // out of calls for this minute, so carry on when the oldest one drops off:
    if (waiting.length && recent.length >= maxPerMinute && !timer) {
      timer = setTimeout(() => {
        timer = null;
        runNext();
      }, MINUTE_MS - (now() - recent[0].at));
    }
  }

  // the same company often has several jobs in one list, they all share one lookup:
  return function lookup(companyName) {
    const key = companyName.toLowerCase();
    if (!pending.has(key)) {
      pending.set(
        key,
        new Promise((resolve) => {
          waiting.push({ companyName, key, resolve });
        }),
      );
      runNext();
    }
    return pending.get(key);
  };
}
