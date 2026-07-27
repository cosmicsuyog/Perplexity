import axios from "axios";
import { API_BASE_URL } from "./api.config";

const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
});

export const sendMessage = async ({ message, chatId }) => {
  const response = await api.post("/api/chats/message", {
    message,
    chat: chatId,
  });
  return response.data;
};

export const getChats = async () => {
  const response = await api.get("/api/chats");
  return response.data;
};

export const getMessages = async (chatId) => {
  const response = await api.get(`/api/chats/${chatId}/messages`);
  return response.data;
};

export const deleteChat = async (chatId) => {
  const response = await api.delete(`/api/chats/delete/${chatId}`);
  return response.data;
};

export const updateChat = async (chatId, payload) => {
  const response = await api.patch(`/api/chats/${chatId}`, payload);
  return response.data;
};

export const uploadPdf = async (
  formData,
  { onUploadProgress, signal } = {},
) => {
  const response = await api.post("/api/pdf/upload", formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
    onUploadProgress,
    signal,
  });
  return response.data;
};

export const askDocumentQuestion = async ({ documentId, question }) => {
  const response = await api.post("/api/chat", { documentId, question });
  return response.data;
};
