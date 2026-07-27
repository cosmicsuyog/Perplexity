import { reportErrorToOpsPulse } from "../services/opspulse.service.js";

const errorHandler = async (err, req, res, next) => {
  const statusCode = err.statusCode || 500;
  const message = err.message || "Internal server error";

  console.error(`[${req.method}] ${req.originalUrl}`, err);

  reportErrorToOpsPulse({
    service: "perplexity-backend",
    error: err,
    statusCode,
    metadata: {
      method: req.method,
      path: req.originalUrl,
      userId: req.user?._id?.toString?.() || req.user?.id,
    },
  }).catch((reportErr) => {
    console.error("[OpsPulse] Background report failed:", reportErr.message);
  });

  res.status(statusCode).json({
    success: false,
    message,
    error: process.env.NODE_ENV === "production" ? undefined : err.stack,
  });
};

export default errorHandler;
