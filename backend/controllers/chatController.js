const Document = require("../models/document");
const axios = require("axios");

exports.askQuestion = async (req, res) => {
  const { question } = req.body;

  try {
    const results = await Document.find({
      content: { $regex: question, $options: "i" },
    }).limit(5);

    const context = results.map((d) => d.content).join("\n---\n");

    const response = await axios.post(process.env.PYTHON_SERVER_URL, {
      question,
      context,
    });

    res.json({
      answer: response.data.answer,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "internal server error" });
  }
};
