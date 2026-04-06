import express from "express";
import cookieParser from "cookie-parser";
import morgan from "morgan";
import cors from "cors";
import authRouter from "./routes/auth.routes.js";
import chatRouter from "./routes/chat.routes.js";

const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(morgan("dev"));
app.use(cors({
    origin: process.env.FRONTEND_URL || "*",
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE"]
}));

// Health Checks and Welcome Route
app.get("/", (req, res) => {
    res.status(200).json({
        status: "success",
        message: "Perplexity-AI API is online and the server is healthy!",
        healthCheck: "/api/health"
    });
});

// API Routes
app.get("/api/health", (req, res) => {
    res.status(200).json({
        status: "success",
        message: "Perplexity-AI Backend API is running",
        version: "1.0.0",
        timestamp: new Date().toISOString()
    });
});

// Also handle /health internally if Vercel strips the /api prefix
app.get("/health", (req, res) => {
    res.status(200).json({
        status: "success",
        message: "Perplexity-AI Backend API is running",
        version: "1.0.0",
        timestamp: new Date().toISOString()
    });
});

app.use("/api/auth", authRouter);
app.use("/api/chats", chatRouter);

// 404 Error handler for API
app.use("/api", (req, res) => {
    res.status(404).json({
        status: "error",
        message: `API Path ${req.originalUrl} not found.`
    });
});

export default app;