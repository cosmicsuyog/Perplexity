import { Router } from "express";
import {
  sendMessage,
  getChats,
  getMessages,
  deleteChat,
  askDocumentQuestion,
  updateChat,
} from "../controllers/chat.controller.js";
import { authUser } from "../middlewares/auth.middleware.js";

const chatRouter = Router();

chatRouter.post("/message", authUser, sendMessage);
chatRouter.post("/", authUser, askDocumentQuestion);
chatRouter.post("/ask", authUser, askDocumentQuestion);
chatRouter.get("/", authUser, getChats);
chatRouter.get("/:chatId/messages", authUser, getMessages);
chatRouter.patch("/:chatId", authUser, updateChat);
chatRouter.delete("/delete/:chatId", authUser, deleteChat);

export default chatRouter;
