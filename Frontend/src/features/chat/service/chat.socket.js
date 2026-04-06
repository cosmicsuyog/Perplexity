import { io } from "socket.io-client";
import { addNewMessage } from "../chat.slice";

let socket;

export const initializeSocketConnection = (dispatch) => {
    if (socket) return; // Prevent multiple connections

    const socketUrl = import.meta.env.VITE_API_BASE_URL || "http://localhost:3000";
    socket = io(socketUrl, {
        withCredentials: true,
    });

    socket.on("connect", () => {
        console.log("Connected to Socket.IO server");
    });

    socket.on("aiMessage", (data) => {
        console.log("Received AI message via socket:", data);
        const { chatId, content, role } = data;
        dispatch(addNewMessage({ chatId, content, role }));
    });

    socket.on("disconnect", () => {
        console.log("Disconnected from Socket.IO server");
    });

    return socket;
};

export const getSocket = () => socket;