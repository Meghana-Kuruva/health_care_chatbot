const mongoose = require("mongoose");
const documentSchema = new mongoose.Schema({
  page: Number,
  content: String,
});

module.exports = mongoose.model("Document", documentSchema);
