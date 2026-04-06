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
const allowedOrigins = [
    process.env.FRONTEND_URL,
    "https://perplexity-1-huvh.onrender.com",
    "http://localhost:5173",
    "http://localhost:3000"
].filter(Boolean);

app.use(cors({
    origin: function (origin, callback) {
        // Allow requests with no origin (like mobile apps or curl requests)
        if (!origin) return callback(null, true);
        if (allowedOrigins.indexOf(origin) === -1) {
            const msg = 'The CORS policy for this site does not allow access from the specified Origin.';
            return callback(new Error(msg), false);
        }
        return callback(null, true);
    },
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