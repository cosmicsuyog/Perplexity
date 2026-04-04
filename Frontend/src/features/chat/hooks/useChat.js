import { initializeSocketConnection } from "../service/chat.socket";
import { sendMessage, getChats, getMessages, deleteChat } from "../service/chat.api";
import { setChats, setCurrentChatId, setError, setLoading, createNewChat, addNewMessage, addMessages } from "../chat.slice";
import { useDispatch } from "react-redux";


export const useChat = () => {

    const dispatch = useDispatch()


    async function handleSendMessage({ message, chatId }) {
        dispatch(setLoading(true));
        
        // Add user message to UI immediately for better UX
        if (chatId) {
            dispatch(addNewMessage({
                chatId,
                content: message,
                role: "user",
            }));
        }

        try {
            const data = await sendMessage({ message, chatId });
            const { chat } = data;
            
            // If it's a new chat, we must sync the ID before the socket message arrives
            if (!chatId) {
                dispatch(createNewChat({
                    chatId: chat._id,
                    title: chat.title,
                }));
                // Set the current ID immediately so follow-up socket messages find their home
                dispatch(setCurrentChatId(chat._id));
                localStorage.setItem('currentChatId', chat._id);
                
                dispatch(addNewMessage({
                    chatId: chat._id,
                    content: message,
                    role: "user",
                }));
            }
            
        } catch (error) {
            dispatch(setError("Failed to send message"));
            console.error(error);
        } finally {
            dispatch(setLoading(false));
        }
    }

    function handleNewChat() {
        localStorage.removeItem('currentChatId');
        dispatch(setCurrentChatId(null));
    }

    async function handleGetChats() {
        dispatch(setLoading(true))
        const data = await getChats()
        const { chats } = data
        
        const chatMap = chats.reduce((acc, chat) => {
            acc[chat._id] = {
                id: chat._id,
                title: chat.title,
                messages: [],
                lastUpdated: chat.updatedAt,
            }
            return acc
        }, {});
        
        dispatch(setChats(chatMap))
        dispatch(setLoading(false))
        
        const savedChatId = localStorage.getItem('currentChatId');
        if (savedChatId && chatMap[savedChatId]) {
            handleOpenChat(savedChatId, chatMap);
        }
    }

    async function handleOpenChat(chatId, chats) {
        localStorage.setItem('currentChatId', chatId);
        if (chats[chatId]?.messages.length === 0) {
            const data = await getMessages(chatId)
            const { messages } = data

            const formattedMessages = messages.map(msg => ({
                id: msg._id, // Include the ID for keying
                content: msg.content,
                role: msg.role,
            }))

            dispatch(addMessages({
                chatId,
                messages: formattedMessages,
            }))
        }
        dispatch(setCurrentChatId(chatId))
    }

    return {
        initializeSocketConnection: () => initializeSocketConnection(dispatch),
        handleSendMessage,
        handleGetChats,
        handleOpenChat,
        handleNewChat
    }

}