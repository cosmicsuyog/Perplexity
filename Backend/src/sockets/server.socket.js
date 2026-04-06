import { Server } from "socket.io";

let io;

export function initSocket(httpServer) {
    io = new Server(httpServer, {
        cors: {
            origin: process.env.FRONTEND_URL || "http://localhost:5173",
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