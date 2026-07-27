import chatModel from "../models/chat.model.js";
import messageModel from "../models/message.model.js";
import { generateResponse, generateChatTitle, generateResponseStream } from "../services/ai.service.js";
import { getIO } from "../sockets/server.socket.js";
import { retrieveAndAnswer } from "../services/retrieval.service.js";
import Document from "../models/Document.js";

export async function sendMessage(req, res) {
  const { message, chat: chatId } = req.body;

  if (!message || typeof message !== "string" || !message.trim()) {
    return res.status(400).json({
      success: false,
      message: "Message content cannot be empty",
    });
  }

  let title = null,
    chat = null;

  if (!chatId) {
    title = await generateChatTitle(message);
    chat = await chatModel.create({
      user: req.user.id,
      title,
    });
  }

  const targetChatId = chatId || chat._id;

  const userMessage = await messageModel.create({
    chat: targetChatId,
    content: message,
    role: "user",
  });

  // Fetch message history for AI context (excluding the upcoming placeholder)
  const messages = await messageModel.find({ chat: targetChatId }).sort({ createdAt: 1 });

  // Create a placeholder AI message
  const aiMessage = await messageModel.create({
    chat: targetChatId,
    content: "",
    role: "ai",
  });

  let fullResponse = "";
  
  try {
    const io = getIO();
    
    // Stream the response
    for await (const chunk of generateResponseStream(messages)) {
      fullResponse += chunk;
      
      // Emit each chunk via Socket.IO
      io.emit("aiMessageChunk", {
        chatId: targetChatId,
        id: aiMessage._id,
        content: chunk,
        role: "ai",
      });
    }

    if (!fullResponse.trim()) {
      fullResponse = "Sorry, I couldn't generate a response.";
    }

    // Update the message with the complete response
    await messageModel.findByIdAndUpdate(aiMessage._id, {
      content: fullResponse,
    });

    // Emit completion signal
    io.emit("aiMessageComplete", {
      chatId: targetChatId,
      id: aiMessage._id,
      content: fullResponse,
      role: "ai",
    });

  } catch (error) {
    console.error("Streaming error:", error);
    try {
      // Fallback to non-streaming if streaming fails
      const result = await generateResponse(messages);
      fullResponse = result || "Sorry, I couldn't generate a response.";
    } catch (fallbackErr) {
      console.error("Fallback generation error:", fallbackErr);
      fullResponse = "Sorry, an error occurred while processing your request.";
    }
    
    await messageModel.findByIdAndUpdate(aiMessage._id, {
      content: fullResponse,
    });

    try {
      const io = getIO();
      io.emit("aiMessage", {
        chatId: targetChatId,
        id: aiMessage._id,
        content: fullResponse,
        role: "ai",
      });
    } catch (socketError) {
      console.error("Failed to emit socket message:", socketError.message);
    }
  }

  res.status(201).json({
    title,
    chat,
    aiMessage: { ...aiMessage.toObject(), content: fullResponse },
  });
}

export async function askDocumentQuestion(req, res, next) {
  try {
    const { documentId, question } = req.body;

    if (!documentId || !question?.trim()) {
      return res.status(400).json({
        success: false,
        message: "documentId and question are required",
      });
    }

    const document = await Document.findOne({
      _id: documentId,
      createdBy: req.user.id,
    });

    if (!document) {
      const error = new Error("Document not found");
      error.statusCode = 404;
      throw error;
    }

    const result = await retrieveAndAnswer({
      documentId: document._id.toString(),
      question: question.trim(),
      namespace: document.namespace,
    });

    res.status(200).json({
      success: true,
      documentId: document._id,
      answer: result.answer,
      matches: result.matches,
    });
  } catch (error) {
    next(error);
  }
}

export async function getChats(req, res) {
  const user = req.user;

  const chats = await chatModel.find({ user: user.id }).sort({
    pinned: -1,
    updatedAt: -1,
  });

  res.status(200).json({
    message: "Chats retrieved successfully",
    chats,
  });
}

export async function updateChat(req, res) {
  const { chatId } = req.params;
  const { title, pinned } = req.body;
  const updates = {};

  if (typeof title === "string") {
    const trimmedTitle = title.trim();
    if (!trimmedTitle) {
      return res.status(400).json({
        success: false,
        message: "Chat title cannot be empty",
      });
    }
    updates.title = trimmedTitle.slice(0, 120);
  }

  if (typeof pinned === "boolean") {
    updates.pinned = pinned;
  }

  if (Object.keys(updates).length === 0) {
    return res.status(400).json({
      success: false,
      message: "No supported chat updates provided",
    });
  }

  const chat = await chatModel.findOneAndUpdate(
    { _id: chatId, user: req.user.id },
    { $set: updates },
    { returnDocument: 'after', runValidators: true }
  );

  if (!chat) {
    return res.status(404).json({
      success: false,
      message: "Chat not found",
    });
  }

  res.status(200).json({
    success: true,
    message: "Chat updated successfully",
    chat,
  });
}

export async function getMessages(req, res) {
  const { chatId } = req.params;

  const chat = await chatModel.findOne({
    _id: chatId,
    user: req.user.id,
  });

  if (!chat) {
    return res.status(404).json({
      message: "Chat not found",
    });
  }

  const messages = await messageModel.find({
    chat: chatId,
  });

  res.status(200).json({
    message: "Messages retrieved Successfully",
    messages,
  });
}

export async function deleteChat(req, res) {
  const { chatId } = req.params;

  const chat = await chatModel.findOne({
    _id: chatId,
    user: req.user.id,
  });

  if (!chat) {
    return res.status(404).json({
      message: "Chat not found",
    });
  }

  await messageModel.deleteMany({
    chat: chatId,
  });

  await chatModel.deleteOne({
    _id: chatId,
    user: req.user.id,
  });

  res.status(200).json({
    message: "Chat deleted successfully",
  });
}
