const longDate = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

// turns 2026-12-03 into 3 December 2026:
export function formatDay(day) {
  return day ? longDate.format(new Date(`${day}T00:00:00Z`)) : null;
}
