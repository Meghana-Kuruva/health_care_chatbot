const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const http = require("http");
const { Server } = require("socket.io");
const bodyParser = require("body-parser");
require("dotenv").config();

const chatRoutes = require("./routes/chatRoutes");
const { router: authRoutes } = require("./routes/authRoutes");
const prescriptionRoutes = require("./routes/prescriptionRoutes");
const appointmentRoutes = require("./routes/appointmentRoutes");


const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: "*", // allow all origins for now
    methods: ["GET", "POST"],
  },
});

app.use(cors());
app.use(bodyParser.json());

mongoose
  .connect(`${process.env.MONGO_URL}${process.env.MONGO_DB}`)

  .then(() => {
    console.log(" MongoDB connected successfully");
    server.listen(3000, () => console.log(" Server running on port 3000"));
  })
  .catch((err) => {
    console.error("Error connecting to MongoDB:", err);
  });

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/chat", chatRoutes);
app.use("/api/prescriptions", prescriptionRoutes);
app.use("/api/appointments", appointmentRoutes);

// Socket.io for Real-time chat
io.on("connection", (socket) => {
  console.log("A user connected:", socket.id);

  socket.on("join_room", (room) => {
    socket.join(room);
    console.log(`User joined room: ${room}`);
  });

  socket.on("send_message", (data) => {
    // data: { room, sender, message, timestamp }
    io.to(data.room).emit("receive_message", data);
  });

  // WebRTC Signaling
  socket.on("join_video", (room) => {
    socket.join(room);
    socket.to(room).emit("user_joined_video", socket.id);
  });

  socket.on("signal", (data) => {
    // data: { room, signal, senderId }
    socket.to(data.room).emit("signal", {
      signal: data.signal,
      senderId: socket.id
    });
  });

  socket.on("disconnect", () => {

    console.log("User disconnected:", socket.id);
  });
});

module.exports = app;

