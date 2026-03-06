const express = require("express");
const router = express.Router();
const ChatMessage = require("../models/chatMessage");
const { auth } = require("./authRoutes");

// Send AI Message
router.post("/ai", async (req, res) => {
  try {
    const { userId, message } = req.body;
    // Save user message to history as AI conversation
    const userMsg = new ChatMessage({ senderId: userId, receiverId: "AI", message, type: "ai_chat" });
    await userMsg.save();

    // Call LLM
    // ... logic from before ...
    // then save bot response
    // const botMsg = new ChatMessage({ senderId: "AI", receiverId: userId, message: botResponse, type: "ai_chat" });
    // await botMsg.save();
    res.status(201).send(userMsg);
  } catch (error) {
    res.status(500).send({ error: error.message });
  }
});

// Get Chat history
router.get("/history/:roomId", auth, async (req, res) => {
  try {
    const messages = await ChatMessage.find({ room: req.params.roomId }).sort({ timestamp: 1 });
    res.send(messages);
  } catch (error) {
    res.status(500).send({ error: error.message });
  }
});

// Save Direct Message manually if socket.io is not enough
router.post("/save-direct", auth, async (req, res) => {
  try {
    const { receiverId, message, room } = req.body;
    const msg = new ChatMessage({ senderId: req.user._id, receiverId, message, room, type: "direct_chat" });
    await msg.save();
    res.status(201).send(msg);
  } catch (error) {
    res.status(400).send({ error: error.message });
  }
});

module.exports = router;
