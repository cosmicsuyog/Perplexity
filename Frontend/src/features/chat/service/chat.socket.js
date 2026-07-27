import { io } from "socket.io-client";
import { addNewMessage, appendMessageChunk } from "../chat.slice";
import { API_BASE_URL } from "./api.config";

let socket;

export const initializeSocketConnection = (dispatch) => {
    if (socket) return; // Prevent multiple connections

    socket = io(API_BASE_URL, {
        withCredentials: true,
    });

    socket.on("connect", () => {
        console.log("Connected to Socket.IO server");
    });

    socket.on("aiMessage", (data) => {
        console.log("Received AI message via socket:", data);
        const { chatId, id, content, role } = data;
        dispatch(addNewMessage({ chatId, id, content, role }));
    });

    socket.on("aiMessageChunk", (data) => {
        console.log("Received AI message chunk via socket:", data);
        const { chatId, id, content, role } = data;
        dispatch(appendMessageChunk({ chatId, id, content, role }));
    });

    socket.on("aiMessageComplete", (data) => {
        console.log("Received AI message complete signal:", data);
        const { chatId, id, content, role } = data;
        dispatch(addNewMessage({ chatId, id, content, role }));
    });

    socket.on("disconnect", () => {
        console.log("Disconnected from Socket.IO server");
    });

    return socket;
};

export const getSocket = () => socket;
