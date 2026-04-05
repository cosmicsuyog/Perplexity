import express from "express"
import cookieParser from "cookie-parser"
import morgan from "morgan";
import authRouter from "./routes/auth.routes.js";
import cors from "cors";
import chatRouter from "./routes/chat.routes.js";



const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }))
app.use(cookieParser());
app.use(morgan("dev"));
app.use(cors(
    {
        origin: "http://localhost:5173",
        credentials: true,
        methods: ["GET", "POST", "PUT", "DELETE"]
    }
));

// Health check route




































































































app.get("/api/health", (req, res) => {
    res.status(200).json({
        status: "success",
        message: "Perplexity-AI Backend API is running",
        version: "1.0.0",
        timestamp: new Date().toISOString()
    });
});


app.use("/api/auth", authRouter)
app.use("/api/chats", chatRouter)

// 404 Error handler
app.use((req, res) => {
    res.status(404).json({
        status: "error",
        message: `Path ${req.originalUrl} not found on this server.`
    });
});




export default app;