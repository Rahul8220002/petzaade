import app from "./src/app.js";
import http from "http";
import { initializeSocket } from "./src/socket/socket.service.js";

const server = http.createServer(app);
initializeSocket(server);


const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`Server running on port http://localhost:${PORT}`);
});
