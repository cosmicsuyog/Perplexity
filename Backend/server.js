import "dotenv/config";
import app from "./src/app.js";
import connectDB from "./src/config/database.js";
import { initSocket } from "./src/sockets/server.socket.js";
import http from "http";

const DEFAULT_PORT = Number(process.env.PORT) || 3000;

const startServer = (port) => {
  const httpServer = http.createServer(app);
  initSocket(httpServer);

  httpServer.on("error", (error) => {
    if (error.code === "EADDRINUSE") {
      const nextPort = port + 1;
      console.error(
        `Port ${port} is already in use. Trying ${nextPort} instead.`
      );
      startServer(nextPort);
      return;
    }

    console.error("Failed to start server:", error);
    process.exit(1);
  });

  httpServer.listen(port, () => {
    console.log(`Server is running on port ${port}`);
  });
};

connectDB()
  .then(() => startServer(DEFAULT_PORT))
  .catch((err) => {
    console.log("MONGODB connecion failed : ", err);
    process.exit(1);
  });

export default app;
