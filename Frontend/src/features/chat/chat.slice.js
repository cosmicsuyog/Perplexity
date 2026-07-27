import { createSlice } from '@reduxjs/toolkit';


const chatSlice = createSlice({
    name: 'chat',
    initialState: {
        chats: {},
        currentChatId: null,
        isLoading: false,
        error: null,
    },
    reducers: {
        createNewChat: (state, action) => {
            const { chatId, title } = action.payload
            state.chats[ chatId ] = {
                id: chatId,
                title,
                pinned: false,
                messages: [],
                lastUpdated: new Date().toISOString(),
            }
        },
        updateChatLocal: (state, action) => {
            const { chatId, title, pinned, lastUpdated } = action.payload
            if (!state.chats[chatId]) return
            if (typeof title === 'string') state.chats[chatId].title = title
            if (typeof pinned === 'boolean') state.chats[chatId].pinned = pinned
            if (lastUpdated) state.chats[chatId].lastUpdated = lastUpdated
        },
        removeChatLocal: (state, action) => {
            const chatId = action.payload
            delete state.chats[chatId]
            if (state.currentChatId === chatId) {
                state.currentChatId = null
            }
        },
        addNewMessage: (state, action) => {
            const { chatId, id, content, role, pending } = action.payload
            if (state.chats[chatId]) {
                const messages = state.chats[chatId].messages
                
                // 1. If an existing message has the same ID, update its content and state
                if (id) {
                    const existingMsg = messages.find((m) => m.id === id)
                    if (existingMsg) {
                        existingMsg.content = content
                        existingMsg.pending = Boolean(pending)
                        return
                    }
                }
                
                // 2. If the last message is a pending AI placeholder, update it
                const lastMsg = messages[messages.length - 1]
                if (lastMsg && lastMsg.role === role && lastMsg.pending && content) {
                    if (id) lastMsg.id = id
                    lastMsg.content = content
                    lastMsg.pending = Boolean(pending)
                    return
                }

                // 3. Avoid exact duplicate completed messages
                const duplicate = messages.some((message) => {
                    if (id && message.id === id) return true
                    return message.content === content && message.role === role && !message.pending
                })
                if (duplicate) return

                messages.push({
                    id: id || `${role}-${Date.now()}-${Math.random().toString(36).slice(2)}`,
                    content,
                    role,
                    pending: Boolean(pending),
                })
                state.chats[chatId].lastUpdated = new Date().toISOString()
            }
        },
        appendMessageChunk: (state, action) => {
            const { chatId, id, content, role } = action.payload
            if (state.chats[chatId]) {
                const messages = state.chats[chatId].messages
                const lastMessage = messages[messages.length - 1]
                
                if (lastMessage && lastMessage.role === role) {
                    // Append to existing message
                    lastMessage.content += content
                    if (id) lastMessage.id = id
                    lastMessage.pending = false
                } else {
                    // Create new message if no matching one found
                    messages.push({
                        id: id || `${role}-${Date.now()}-${Math.random().toString(36).slice(2)}`,
                        content,
                        role,
                        pending: false,
                    })
                }
                state.chats[chatId].lastUpdated = new Date().toISOString()
            }
        },
        addMessages: (state, action) => {
            const { chatId, messages } = action.payload
            if (!state.chats[chatId]) return
            const existingPending = state.chats[chatId].messages.filter((message) => message.pending)
            const normalized = messages.map((message, index) => ({
                ...message,
                id: message.id || `${chatId}-message-${index}`,
                pending: false,
            }))
            state.chats[chatId].messages = [
                ...normalized,
                ...existingPending.filter((message) => !normalized.some((item) => `${item.role}:${item.content}` === `${message.role}:${message.content}`)),
            ]
        },
        setChats: (state, action) => {
            state.chats = action.payload
        },
        setCurrentChatId: (state, action) => {
            state.currentChatId = action.payload
        },
        setLoading: (state, action) => {
            state.isLoading = action.payload
        },
        setError: (state, action) => {
            state.error = action.payload
        },
    }
})

export const { setChats, setCurrentChatId, setLoading, setError, createNewChat, updateChatLocal, removeChatLocal, addNewMessage, addMessages, appendMessageChunk } = chatSlice.actions
export default chatSlice.reducer


// chats = {
//     "docker and AWS": {
//         messages: [
//             {
//                 role: "user",
//                 content: "What is docker?"
//             },
//             {
//                 role: "ai",
//                 content: "Docker is a platform that allows developers to automate the deployment of applications inside lightweight, portable containers. It provides an efficient way to package and distribute software, ensuring consistency across different environments."
//             }
//         ],
//         id: "docker and AWS",
//         lastUpdated: "2024-06-20T12:34:56Z",
//     }

// }
