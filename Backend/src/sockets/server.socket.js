import { Server } from "socket.io";

let io;

export function initSocket(httpServer) {
    const allowedOrigins = [
        process.env.FRONTEND_URL,
        "https://perplexity-1-huvh.onrender.com",
        "http://localhost:5173",
        "http://localhost:3000"
    ].filter(Boolean);

    io = new Server(httpServer, {
        cors: {
            origin: function (origin, callback) {
                if (!origin) return callback(null, true);
                if (allowedOrigins.indexOf(origin) === -1) {
                    const msg = 'The CORS policy for this site does not allow access from the specified Origin.';
                    return callback(new Error(msg), false);
                }
                return callback(null, true);
            },
            credentials: true,
        }
    })


    console.log("Socket server initialized")

    io.on("connection", (socket) => {
        console.log("A user connected", socket.id)
    })
    io.on('disconnect', () => {
        console.log("A user disconnected", socket.id)
    })
}

export function getIO() {
    if (!io) {
        throw new Error("Socket.io not initialized")
    }
    return io
}