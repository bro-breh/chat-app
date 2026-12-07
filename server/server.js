
import express from "express";
import http from "http";
import { Server } from "socket.io";


const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: "http://localhost:5173",
    methods: ["GET", "POST"]
  }
});


io.on("connection", (socket) => {

  console.log("A user connected:", socket.id);

  

  socket.on("send_message", (data) => {

    console.log("Message received:", data);

    io.emit("receive_message", data);

  });


  socket.on("disconnect", () => {

    console.log("A user disconnected:", socket.id);

  });

});


server.listen(3001, () => {
  console.log("Socket.IO server running on port 3001");
});
