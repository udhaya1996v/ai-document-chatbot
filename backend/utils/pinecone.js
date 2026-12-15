
const { Pinecone } = require("@pinecone-database/pinecone");

const pinecone = new Pinecone({
    apiKey: process.env.PINECONE_API_KEY
});

// Get Pinecone index
const getPineconeIndex = () => {
    return pinecone.index({
        name: process.env.PINECONE_INDEX,
        namespace: "pdf-documents"
    });
};

// Store document chunks in Pinecone
const storeChunks = async (chunks, filename, originalName) => {
    const index = getPineconeIndex();

    console.log("Filename being stored:", filename);

    const documents = chunks.map((chunk, i) => ({
        _id: `${filename}-${i + 1}`,
        chunk_text: chunk,
        title: originalName,
        storage_filename: filename
    }));

    const response = await index.documents.upsert({
        documents
    });

    console.log("Chunks sent to Pinecone:", documents.length);

    if (response.upsertedCount !== documents.length) {
        throw new Error("Not all document chunks were uploaded.");
    }

    console.log("Document chunks successfully uploaded!");

    return documents.length;
};

// Search relevant document chunks
const searchChunks = async (question, filenames, topK = 8) => {
    try {
        const index = getPineconeIndex();

        console.log("Filenames being searched:", filenames);

        const results = await index.documents.search({
            scoreBy: [
                {
                    type: "embed",
                    field: "chunk_text",
                    query: question
                }
            ],
            filter: {
                storage_filename: {
                    $in: filenames
                }
            },
            topK,
            includeFields: [
                "chunk_text",
                "title",
                "storage_filename"
            ]
        });

        console.log("Sample Pinecone result:", results.matches[0]);

        return results.matches;

    } catch (error) {
        console.error("Pinecone search error:", error);

        throw new Error(
            "Unable to search documents. Please try again later."
        );
    }
};

// Fetch all chunks for document summarization
const fetchDocumentChunks = async (filenames) => {
    const index = getPineconeIndex();

    console.log("Filenames sent to Pinecone:", filenames);

    // Retry up to 5 times if documents are not visible yet
    for (let attempt = 1; attempt <= 5; attempt++) {
        const allDocuments = [];
        let paginationToken;

        do {
            const response = await index.documents.fetch({
                filter: {
                    storage_filename: {
                        $in: filenames
                    }
                },
                includeFields: [
                    "chunk_text",
                    "title",
                    "storage_filename"
                ],
                limit: 100,
                paginationToken
            });

            allDocuments.push(
                ...Object.values(response.documents || {})
            );

            paginationToken = response.pagination?.next;

        } while (paginationToken);

        console.log(
            `Fetch attempt ${attempt}:`,
            allDocuments.length,
            "documents found"
        );

        if (allDocuments.length > 0) {
            return allDocuments;
        }

        if (attempt < 5) {
            await new Promise(resolve =>
                setTimeout(resolve, 2000)
            );
        }
    }

    return [];
};

// Delete document chunks from Pinecone
const deleteDocumentChunks = async (filename) => {
    const index = getPineconeIndex();

    await index.documents.delete({
        filter: {
            storage_filename: {
                $eq: filename
            }
        }
    });

    console.log("Document chunks deletion requested:", filename);
};

module.exports = {
    getPineconeIndex,
    storeChunks,
    searchChunks,
    fetchDocumentChunks,
    deleteDocumentChunks
};
