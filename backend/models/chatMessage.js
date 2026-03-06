const mongoose = require("mongoose");

const ChatMessageSchema = new mongoose.Schema({
  senderId: { type: String, required: true },
  receiverId: { type: String, required: true },
  message: { type: String, required: true },
  room: { type: String },
  type: { type: String, enum: ["ai_chat", "direct_chat"], default: "ai_chat" },
  timestamp: { type: Date, default: Date.now },
});

module.exports = mongoose.model("ChatMessage", ChatMessageSchema);

