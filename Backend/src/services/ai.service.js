import {ChatGoogleGenerativeAI} from "@langchain/google-genai";
import {ChatMistralAI} from "@langchain/mistralai";
import {HumanMessage, SystemMessage , AIMessage,tool,createAgent} from "langchain"
 

const geminiModel = new ChatGoogleGenerativeAI({
    model:"gemini-flash-latest",
    apiKey:process.env.GEMINI_API_KEY
});

const mistralModel = new ChatMistralAI({
    model:"mistral-medium-latest",
    apikey:process.env.MISTRAL_API_KEY
});

const agent = createAgent({
    model:mistralModel,
    
})
export async function generateResponse(message){
    console.log(message)

    const response = await agent.invoke({
        messages:[
            new SystemMessage(`
                You are a helpful and precise assistant for answering questions.
                if you don't know the answer say you dont know.
                If the question required up to date information ,use the "searchInternet" tool to get the latest information from the internet and then answer based on the search results.
                `),
                ...(message.map((msg)=>{
                    if(msg.role == "user"){
                        return new HumanMessage(msg.content)
                    }else if (msg.role == "ai") {
                        return new AIMessage(msg.content)
                    }
                }))

        ]
    });

    return response.messages[ response.messages.length - 1].text;   
}

export async function generateChatTitle(message){
    

    const response = await mistralModel.invoke([
        new SystemMessage(`
            You are helpful assistant that generates concise and descriptive titles for chat conversations.
            User will be provide you with the first message of a chat conversation,and you will generate title that captures the essence of the conversation in 2-4 words. the title should be clear ,relevant and engaging , giving users a quick understanding of the chat's topic. `),
            new HumanMessage(
                `Generate a title for this chat conversation: "${message}"`
            )
            
    ])

    return response.text;
}   