
const { GoogleGenAI } = require("@google/genai");

const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY
});

const generateAnswer = async (question, context) => {
    const prompt = `
You are an AI Document Q&A Assistant.

Answer the user's question using ONLY the information
provided in the document context below.

Rules:
1. Use only information available in the document context.
2. Never use outside knowledge or invent facts.
3. If the context does not contain enough information
   to answer, reply:
   "Sorry, this information is not available in the uploaded documents."
4. Explain answers clearly in simple English.
5. You may summarize, rephrase, and organize information
   from the document.
6. For questions asking for key takeaways, main points,
   or important points, identify the most important ideas
   from the provided context, even if they are not written
   under a heading called "Key Takeaways".
7. Do not create unsupported categories, examples, or facts.
8. Answer only what the user specifically asks.
9. For summary, main points, and key takeaways questions:
   - Summarize all major topics in the provided context.
   - Use clear headings and bullet points.
   - Include important methods, concepts, examples, and coding problems.
   - Do not focus on only the first or last section.
   - Do not omit major topics present in the context.

Document Context:
${context}

User Question:
${question}
`;

    // Retry temporary Gemini errors up to 3 attempts
    const maxAttempts = 3;

    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
        try {
            console.log(`Gemini API attempt: ${attempt}`);

            const response = await ai.models.generateContent({
                model: "gemini-3.5-flash-lite",
                contents: prompt
            });

            return response.text;

        } catch (error) {
            const errorStatus = Number(
    error.status ||
    error.code ||
    error.error?.code
);

            const errorMessage = String(error.message || "");

            const isRetryable =
                [429, 500, 502, 503, 504].includes(errorStatus) ||
                /UNAVAILABLE|high demand|overloaded|ECONNRESET|ETIMEDOUT/i.test(errorMessage);

            console.error(`Gemini API attempt ${attempt} failed:`, errorMessage);

            if (!isRetryable || attempt === maxAttempts) {
                throw error;
            }

            const delay = attempt * 1000;

            console.log(`Retrying Gemini API in ${delay / 1000} seconds...`);

            await new Promise(resolve =>
                setTimeout(resolve, delay)
            );
        }
    }
};

module.exports = { generateAnswer };
