// sends every error back in the same shape and never leaks stack traces:
// eslint-disable-next-line no-unused-vars
export default function errorHandler(err, req, res, next) {
  const status = err.status || err.statusCode || 500;
  const isServerError = status >= 500;

  if (isServerError) {
    console.error(err);
  }

  res.status(status).json({
    error: {
      message: isServerError ? "Something went wrong on our side" : err.message,
      code: err.code || (isServerError ? "INTERNAL_ERROR" : "BAD_REQUEST"),
    },
  });
}
