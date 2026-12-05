const MIN_LENGTH = 20;
const MAX_LENGTH = 20000;

// checks the pasted job ad is text and not empty or huge:
export default function validateJobAd(req, res, next) {
  const text = typeof req.body?.text === "string" ? req.body.text.trim() : "";

  if (text.length < MIN_LENGTH || text.length > MAX_LENGTH) {
    return res.status(400).json({
      error: {
        message: `Paste the job ad text, between ${MIN_LENGTH} and ${MAX_LENGTH.toLocaleString("en-GB")} characters`,
        code: "INVALID_JOB_AD",
      },
    });
  }

  req.body.text = text;
  next();
}
