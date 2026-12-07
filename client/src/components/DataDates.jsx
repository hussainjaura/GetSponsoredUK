import useMeta from "../hooks/useMeta.js";
import { formatDay } from "../utils/formatDate.js";

export default function DataDates() {
  const meta = useMeta();
  if (!meta) return null;

  const sponsorsDate = formatDay(meta.sponsors.lastUpdated);
  const rulesDate = formatDay(meta.thresholds.effectiveFrom);

  return (
    <p className="data-dates">
      Sponsor data last updated: {sponsorsDate || "not yet imported"}.
      {rulesDate && (
        <>
          {" "}
          Salary rules from the gov.uk page updated {rulesDate}.
        </>
      )}
    </p>
  );
}
