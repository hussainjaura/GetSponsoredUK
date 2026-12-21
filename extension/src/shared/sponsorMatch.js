// below this score a fuzzy result is probably a different company, same as the website uses:
export const MIN_CLOSE_SCORE = 0.5;

// job sites often add bits like "(UK)" or "· 3 days ago" after the name, so we drop them:
export function cleanCompanyName(rawName) {
  if (!rawName) {
    return "";
  }

  return rawName
    .split(/[·|•\n]/)[0]
    .replace(/\(.*?\)/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function isBRated(sponsor) {
  return sponsor.typeRatings.some((rating) => /b rating/i.test(rating));
}

// turns the search results for a company into the badge colour and a short reason:
export function pickSponsorStatus(results, companyName) {
  const best = results[0];

  if (!best) {
    return {
      status: "red",
      label: "Not on the sponsor register",
      reason: `We couldn't find ${companyName} on the Home Office register.`,
      sponsor: null,
    };
  }

  const isClose = best.exactMatch || best.score >= MIN_CLOSE_SCORE;
  if (!isClose) {
    return {
      status: "red",
      label: "Not on the sponsor register",
      reason: `The nearest name on the register is ${best.organisationName}, which looks like a different company.`,
      sponsor: null,
    };
  }

  if (!best.canSponsorSkilledWorker) {
    return {
      status: "amber",
      label: "Sponsor, but not for Skilled Worker",
      reason: `${best.organisationName} is licensed for other routes only.`,
      sponsor: best,
    };
  }

  if (isBRated(best)) {
    return {
      status: "amber",
      label: "B rated sponsor",
      reason: `${best.organisationName} has a B rating, so it may not be able to sponsor new workers right now.`,
      sponsor: best,
    };
  }

  if (!best.exactMatch) {
    return {
      status: "amber",
      label: "Close match on the register",
      reason: `We found ${best.organisationName}. Check it's the same company.`,
      sponsor: best,
    };
  }

  return {
    status: "green",
    label: "Licensed Skilled Worker sponsor",
    reason: `${best.organisationName} is on the Home Office register for Skilled Worker.`,
    sponsor: best,
  };
}
