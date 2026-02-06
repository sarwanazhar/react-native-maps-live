import express from "express";
import { createServer } from "http";
import { Server, Socket } from "socket.io";

const app = express();
const httpServer = createServer(app);

const io = new Server(httpServer, {
  cors: {
    origin: "*", // restrict later
  },
});

app.use(express.json());

app.get("/", (_req, res) => {
  res.send("Live location server running");
});

type LocationPayload = {
  userId: string;
  latitude: number;
  longitude: number;
  roomId?: string;
};

io.on("connection", (socket: Socket) => {
  console.log("Connected:", socket.id);

  socket.on("join-room", (roomId: string) => {
    socket.join(roomId);
    console.log(`${socket.id} joined ${roomId}`);
  });

  socket.on("location:update", (data: LocationPayload) => {
    if (data.roomId) {
      // send only to room
      socket.to(data.roomId).emit("location:receive", data);
    } else {
      // send to everyone except sender
      socket.broadcast.emit("location:receive", data);
    }
  });

  socket.on("disconnect", () => {
    console.log("Disconnected:", socket.id);
  });
});

httpServer.listen(8080, () => {
  console.log("🚀 Server running on http://localhost:3000");
});
