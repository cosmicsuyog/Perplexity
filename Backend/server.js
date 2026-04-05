import "dotenv/config";
import app from "./src/app.js"
import connectDB from "./src/config/database.js";
import { initSocket } from "./src/sockets/server.socket.js";
import http from "http";

const PORT = process.env.PORT || 3000;


const httpServer = http.createServer(app);

initSocket(httpServer); 


connectDB()
.catch((err)=>{
    console.log("MONGODB connecion failed : ",err);
    process.exit(1)
});


if (process.env.NODE_ENV !== "production") {
    httpServer.listen(PORT,()=>{
        console.log(`Server is running on port ${PORT}`)    
    })
}

export default app;

