
const express = require("express");
const cors = require("cors");
const path = require("path");

require("dotenv").config({
    path: path.join(__dirname, ".env")
});

const documentRoutes = require("./routes/documentRoutes");

const app = express();

app.use(cors());
app.use(express.json());

app.use("/api/documents", documentRoutes);

app.get("/", (req, res) => {
    res.send("AI Document Chatbot API is running!");
});

const PORT = process.env.PORT || 5001;

const server = app.listen(PORT, () => {
    console.log(`AI Chatbot Server running on port ${PORT}`);
});

server.on("error", (error) => {
    console.error("Server error:", error);
});
