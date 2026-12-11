
const { searchChunks } = require("../utils/pinecone");

const searchDocuments = async (req, res) => {
    try {
        const { question } = req.body;

        if (!question || !question.trim()) {
            return res.status(400).json({
                message: "Please enter a question"
            });
        }

        const results = await searchChunks(question);

        return res.status(200).json({
            message: "Search completed successfully",
            question,
            totalResults: results.length,
            results
        });

    } catch (error) {
        console.error("Search error:", error);

        return res.status(500).json({
            message: "Search failed",
            error: error.message
        });
    }
};

module.exports = { searchDocuments };
