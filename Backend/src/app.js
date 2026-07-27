import express from "express";
import cookieParser from "cookie-parser";
import morgan from "morgan";
import cors from "cors";
import authRouter from "./routes/auth.routes.js";
import chatRouter from "./routes/chat.routes.js";
import pdfRouter from "./routes/pdf.routes.js";
import errorHandler from "./middlewares/error.middleware.js";
import { sendTestErrorToOpsPulse } from "./services/opspulse.service.js";

const app = express();

app.use(express.json({ limit: "20mb" }));
app.use(express.urlencoded({ extended: true, limit: "20mb" }));
app.use(cookieParser());
app.use(morgan("dev"));
const allowedOrigins = [
  process.env.FRONTEND_URL,
  "https://perplexity-1-huvh.onrender.com",
  "http://localhost:5174",
  "http://localhost:5173",
  "http://localhost:3000",
  "http://localhost:5000",
].filter(Boolean);

app.use(
  cors({
    origin: function (origin, callback) {
      if (!origin) return callback(null, true);
      if (allowedOrigins.indexOf(origin) === -1) {
        const msg =
          "The CORS policy for this site does not allow access from the specified Origin.";
        return callback(new Error(msg), false);
      }
      return callback(null, true);
    },
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
  })
);

app.get("/", (req, res) => {
  res.status(200).json({
    status: "success",
    message: "Perplexity-AI API is online and the server is healthy!",
    healthCheck: "/api/health",
  });
});

app.get("/api/health", (req, res) => {
  res.status(200).json({
    status: "success",
    message: "Perplexity-AI Backend API is running",
    version: "1.0.0",
    timestamp: new Date().toISOString(),
  });
});

app.get("/health", (req, res) => {
  res.status(200).json({
    status: "success",
    message: "Perplexity-AI Backend API is running",
    version: "1.0.0",
    timestamp: new Date().toISOString(),
  });
});

app.get("/api/test/opspulse", async (req, res) => {
  const result = await sendTestErrorToOpsPulse();

  if (result.skipped) {
    return res.status(503).json({
      success: false,
      message: "OpsPulse is not configured. Set OPSPULSE_URL and OPSPULSE_API_KEY in .env",
    });
  }

  if (!result.ok) {
    return res.status(502).json({
      success: false,
      message: "Failed to send test error to OpsPulse",
      details: result,
    });
  }

  res.status(200).json({
    success: true,
    message: "Test error sent to OpsPulse successfully",
    details: result,
  });
});

app.use("/api/auth", authRouter);
app.use("/api/chats", chatRouter);
app.use("/api/pdf", pdfRouter);
app.use("/api/chat", chatRouter);

app.use("/api", (req, res) => {
  res.status(404).json({
    status: "error",
    message: `API Path ${req.originalUrl} not found.`,
  });
});

app.use(errorHandler);

export default app;
