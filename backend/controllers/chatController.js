
const {
    searchChunks,
    fetchDocumentChunks
} = require("../utils/pinecone");

const { generateAnswer } = require("../utils/gemini");

const chatWithDocument = async (req, res) => {
    try {
        const { question, filenames } = req.body;

        if (!question || !question.trim()) {
            return res.status(400).json({
                message: "Please enter a question"
            });
        }

        if (!Array.isArray(filenames) || filenames.length === 0) {
            return res.status(400).json({
                message: "Please upload at least one document"
            });
        }

        // Step 1: Retrieve relevant chunks
        const isSummaryQuestion =
            /summarize|summary|main points|key takeaways/i.test(question);

        let results;

        if (isSummaryQuestion) {
            // Fetch all document chunks for summarization
            results = await fetchDocumentChunks(filenames);

            // Use semantic search if fetching returns no chunks
            if (results.length === 0) {
                console.log(
                    "Document fetch returned no chunks. Using search fallback."
                );

                const summaryQueries = [
                    question,
                    "main topics, key concepts, definitions and examples",
                    "important points, methods, steps and conclusions"
                ];

                const searchResults = await Promise.all(
                    summaryQueries.map(query =>
                        searchChunks(query, filenames, 20)
                    )
                );

                results = searchResults.flat();
            }
        } else {
            // Retrieve chunks for normal questions
            results = await searchChunks(question, filenames);
        }

        console.log("Uploaded filenames:", filenames);
        console.log("Retrieved chunks:", results.length);

        // Step 2: Remove duplicate content
        const uniqueResults = results.filter(
            (item, index, self) =>
                index === self.findIndex(
                    other => other.chunk_text === item.chunk_text
                )
        );

        // Step 3: Prepare context
        const context = uniqueResults
            .map(item =>
                `Document: ${item.title}\nContent: ${item.chunk_text}`
            )
            .join("\n\n");

        // Step 4: Generate answer using Gemini
        const answer = await generateAnswer(question, context);

        // Step 5: Collect source document names
        const sources = [
            ...new Set(
                uniqueResults
                    .map(item => item.title)
                    .filter(Boolean)
            )
        ];

        // Send response
        return res.status(200).json({
            question,
            answer,
            retrievedChunks: uniqueResults.length,
            sources
        });

    } catch (error) {
        console.error("Chat error:", error);

        if (res.headersSent) {
            return;
        }

        return res.status(500).json({
            message: error.message
        });
    }
};

module.exports = { chatWithDocument };
