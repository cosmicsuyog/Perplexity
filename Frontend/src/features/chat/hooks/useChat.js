import { initializeSocketConnection } from "../service/chat.socket";
import {
  sendMessage,
  getChats,
  getMessages,
  deleteChat,
  updateChat,
  uploadPdf,
  askDocumentQuestion,
} from "../service/chat.api";
import {
  setChats,
  setCurrentChatId,
  setError,
  setLoading,
  createNewChat,
  updateChatLocal,
  removeChatLocal,
  addNewMessage,
  addMessages,
} from "../chat.slice";
import { useDispatch } from "react-redux";

export const useChat = () => {
  const dispatch = useDispatch();

  async function handleSendMessage({ message, chatId }) {
    dispatch(setLoading(true));

    try {
      // 1. If sending in an existing chat, dispatch messages immediately for instant feedback & socket streaming
      let targetChatId = chatId;
      if (targetChatId) {
        dispatch(
          addNewMessage({
            chatId: targetChatId,
            content: message,
            role: "user",
          }),
        );
        dispatch(
          addNewMessage({
            chatId: targetChatId,
            content: "",
            role: "ai",
            pending: true,
          }),
        );
      }

      // 2. Execute HTTP API call
      const data = await sendMessage({ message, chatId });
      const { chat, aiMessage } = data;

      // 3. Handle new chat creation response
      if (!targetChatId && chat) {
        targetChatId = chat._id;
        dispatch(
          createNewChat({
            chatId: targetChatId,
            title: chat.title,
          }),
        );
        dispatch(setCurrentChatId(targetChatId));
        localStorage.setItem("currentChatId", targetChatId);

        dispatch(
          addNewMessage({
            chatId: targetChatId,
            content: message,
            role: "user",
          }),
        );

        if (aiMessage) {
          dispatch(
            addNewMessage({
              chatId: targetChatId,
              id: aiMessage._id,
              content: aiMessage.content || "",
              role: "ai",
            }),
          );
        }
      } else if (targetChatId && aiMessage) {
        // Sync final completed message content
        dispatch(
          addNewMessage({
            chatId: targetChatId,
            id: aiMessage._id,
            content: aiMessage.content || "",
            role: "ai",
          }),
        );
      }
    } catch (error) {
      dispatch(setError("Failed to send message"));
      console.error(error);
    } finally {
      dispatch(setLoading(false));
    }
  }

  async function handleUploadPdf(file, options) {
    dispatch(setLoading(true));
    try {
      const data = await uploadPdf(file, options);
      return data;
    } catch (error) {
      dispatch(setError("Failed to upload PDF"));
      throw error;
    } finally {
      dispatch(setLoading(false));
    }
  }

  function handleNewChat() {
    localStorage.removeItem("currentChatId");
    dispatch(setCurrentChatId(null));
  }

  async function handleGetChats() {
    dispatch(setLoading(true));
    const data = await getChats();
    const { chats } = data;

    const chatMap = chats.reduce((acc, chat) => {
      acc[chat._id] = {
        id: chat._id,
        title: chat.title,
        pinned: Boolean(chat.pinned),
        messages: [],
        lastUpdated: chat.updatedAt,
      };
      return acc;
    }, {});

    dispatch(setChats(chatMap));
    dispatch(setLoading(false));

    const savedChatId = localStorage.getItem("currentChatId");
    if (savedChatId && chatMap[savedChatId]) {
      handleOpenChat(savedChatId, chatMap);
    }
  }

  async function handleOpenChat(chatId, chats) {
    localStorage.setItem("currentChatId", chatId);
    if (chats[chatId]?.messages.length === 0) {
      const data = await getMessages(chatId);
      const { messages } = data;

      const formattedMessages = messages.map((msg) => ({
        id: msg._id, // Include the ID for keying
        content: msg.content,
        role: msg.role,
      }));

      dispatch(
        addMessages({
          chatId,
          messages: formattedMessages,
        }),
      );
    }
    dispatch(setCurrentChatId(chatId));
  }

  async function handleAskDocumentQuestion({ documentId, question, chatId }) {
    dispatch(setLoading(true));

    if (chatId) {
      dispatch(
        addNewMessage({
          chatId,
          content: question,
          role: "user",
          pending: true,
        }),
      );
    }

    try {
      const data = await askDocumentQuestion({ documentId, question });
      if (chatId) {
        dispatch(
          addNewMessage({
            chatId,
            content: data.answer,
            role: "ai",
          }),
        );
      }
      return data;
    } catch (error) {
      dispatch(setError("Failed to ask document"));
      throw error;
    } finally {
      dispatch(setLoading(false));
    }
  }

  async function handleRenameChat(chatId, title) {
    const trimmedTitle = title.trim();
    if (!trimmedTitle) return;

    dispatch(updateChatLocal({ chatId, title: trimmedTitle }));
    try {
      const data = await updateChat(chatId, { title: trimmedTitle });
      dispatch(
        updateChatLocal({
          chatId,
          title: data.chat.title,
          pinned: Boolean(data.chat.pinned),
          lastUpdated: data.chat.updatedAt,
        }),
      );
    } catch (error) {
      dispatch(setError("Failed to rename chat"));
      await handleGetChats();
      console.error(error);
    }
  }

  async function handleTogglePinChat(chatId, pinned) {
    dispatch(updateChatLocal({ chatId, pinned }));
    try {
      const data = await updateChat(chatId, { pinned });
      dispatch(
        updateChatLocal({
          chatId,
          title: data.chat.title,
          pinned: Boolean(data.chat.pinned),
          lastUpdated: data.chat.updatedAt,
        }),
      );
    } catch (error) {
      dispatch(setError("Failed to update pinned chat"));
      await handleGetChats();
      console.error(error);
    }
  }

  async function handleDeleteChat(chatId) {
    dispatch(removeChatLocal(chatId));
    if (localStorage.getItem("currentChatId") === chatId) {
      localStorage.removeItem("currentChatId");
    }

    try {
      await deleteChat(chatId);
    } catch (error) {
      dispatch(setError("Failed to delete chat"));
      await handleGetChats();
      console.error(error);
    }
  }

  return {
    initializeSocketConnection: () => initializeSocketConnection(dispatch),
    handleSendMessage,
    handleGetChats,
    handleOpenChat,
    handleNewChat,
    handleUploadPdf,
    handleAskDocumentQuestion,
    handleRenameChat,
    handleTogglePinChat,
    handleDeleteChat,
  };
};
