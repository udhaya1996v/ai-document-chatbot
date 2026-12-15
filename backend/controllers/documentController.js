
const fs = require("fs/promises");
const path = require("path");

const { deleteDocumentChunks } = require("../utils/pinecone");

// Upload documents
const uploadDocument = (req, res) => {
    try {
        if (!req.files || req.files.length === 0) {
            return res.status(400).json({
                message: "Please upload at least one document"
            });
        }

        const uploadedFiles = req.files.map(file => ({
            filename: file.filename,
            originalName: Buffer.from(
                file.originalname,
                "latin1"
            ).toString("utf8"),
            path: file.path
        }));

        return res.status(200).json({
            message: "Documents uploaded successfully!",
            totalFiles: uploadedFiles.length,
            files: uploadedFiles
        });

    } catch (error) {
        console.error("File upload error:", error);

        return res.status(500).json({
            message: "File upload failed",
            error: error.message
        });
    }
};

// Permanently delete a document

const deleteDocument = async (req, res) => {
    try {
        const { filename } = req.params;

        // Validate the generated filename
        if (!/^\d+-[0-9a-f-]{36}\.(pdf|docx|txt)$/i.test(filename)) {
            return res.status(400).json({
                message: "Invalid document filename"
            });
        }

        const filePath = path.join(
            __dirname,
            "../uploads",
            filename
        );

        // Delete matching chunks from Pinecone
        await deleteDocumentChunks(filename);

        // Delete original file if it exists
        try {
            await fs.unlink(filePath);
        } catch (error) {
            if (error.code !== "ENOENT") {
                throw error;
            }

            console.log("File already missing from storage:", filename);
        }

        return res.status(200).json({
            message: "Document deleted successfully",
            filename
        });

    } catch (error) {
        console.error("Document deletion error:", error);

        return res.status(500).json({
            message: "Unable to delete document",
            error: error.message
        });
    }
};

module.exports = {
    uploadDocument,
    deleteDocument
};
