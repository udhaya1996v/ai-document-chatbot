
const { PDFParse } = require("pdf-parse");
const mammoth = require("mammoth");
const fs = require("fs");
const path = require("path");

const { splitTextIntoChunks } = require("../utils/textChunker");
const { storeChunks } = require("../utils/pinecone");

// Extract text and store document chunks
const extractPdfText = async (req, res) => {
    let parser;

    try {
        const filename = path.basename(req.params.filename);
        const filePath = path.join(__dirname, "../uploads", filename);
        const extension = path.extname(filename).toLowerCase();

        if (![".pdf", ".docx", ".txt"].includes(extension)) {
            return res.status(400).json({
                message: "Only PDF, DOCX and TXT files are supported"
            });
        }

        if (!fs.existsSync(filePath)) {
            return res.status(404).json({
                message: "Document not found"
            });
        }

        const fileBuffer = fs.readFileSync(filePath);
        let extractedText = "";

        // Extract PDF text
        if (extension === ".pdf") {
            parser = new PDFParse({
                data: new Uint8Array(fileBuffer)
            });

            const result = await parser.getText();

            extractedText = result.text.replace(
                /--\s*\d+\s+of\s+\d+\s*--/gi,
                ""
            );
        }

        // Extract Word document text
        else if (extension === ".docx") {
            const result = await mammoth.extractRawText({
                buffer: fileBuffer
            });

            extractedText = result.value;
        }

        // Extract TXT content
        else if (extension === ".txt") {
            extractedText = fileBuffer.toString("utf8");
        }

        console.log("File type:", extension);
        console.log("Extracted text length:", extractedText.length);

        // Validate empty documents
        const readableText = extractedText
            .replace(/[\s\u200B-\u200D\uFEFF\u00A0]/g, "")
            .trim();

        if (!readableText) {
            return res.status(400).json({
                message: "This document is empty. Please upload a document containing text."
            });
        }

        // Split extracted text into chunks
        const chunks = splitTextIntoChunks(extractedText);

        if (!chunks || chunks.length === 0) {
            return res.status(400).json({
                message: "No readable content found in this document."
            });
        }

        // Store chunks in Pinecone
        const originalName = req.query.originalName || filename;

        const totalStored = await storeChunks(
            chunks,
            filename,
            originalName
        );

        return res.status(200).json({
            message: "Document processed and stored in Pinecone successfully!",
            filename,
            fileType: extension,
            totalCharacters: extractedText.length,
            totalChunks: chunks.length,
            totalStored
        });

    } catch (error) {
        console.error("Document processing error:", error);

        return res.status(500).json({
            message: "Document processing failed",
            error: error.message
        });

    } finally {
        if (parser) {
            await parser.destroy();
        }
    }
};

// Validate selected documents
const validateDocuments = async (req, res) => {
    const results = [];

    for (const [index, file] of req.files.entries()) {
        let parser;

        try {
            const extension = path.extname(file.originalname).toLowerCase();
            let extractedText = "";

            if (![".pdf", ".docx", ".txt"].includes(extension)) {
                results.push({
                    index,
                    originalName: file.originalname,
                    valid: false,
                    message: "Only PDF, DOCX and TXT files are supported."
                });

                continue;
            }

            // Extract PDF text
            if (extension === ".pdf") {
                parser = new PDFParse({
                    data: new Uint8Array(file.buffer)
                });

                const result = await parser.getText();

                extractedText = result.text.replace(
                    /--\s*\d+\s+of\s+\d+\s*--/gi,
                    ""
                );
            }

            // Extract Word document text
            else if (extension === ".docx") {
                const result = await mammoth.extractRawText({
                    buffer: file.buffer
                });

                extractedText = result.value;
            }

            // Extract TXT content
            else {
                extractedText = file.buffer.toString("utf8");
            }

            // Check for readable text
            const readableText = extractedText
                .replace(/[\s\u200B-\u200D\uFEFF\u00A0]/g, "")
                .trim();

            if (!readableText) {
                results.push({
                    index,
                    originalName: file.originalname,
                    valid: false,
                    message: "This document is empty or contains no readable text."
                });
            } else {
                results.push({
                    index,
                    originalName: file.originalname,
                    valid: true
                });
            }

        } catch (error) {
            results.push({
                index,
                originalName: file.originalname,
                valid: false,
                message: "Unable to read this document. Please check the file."
            });

        } finally {
            if (parser) {
                await parser.destroy();
            }
        }
    }

    return res.status(200).json({ results });
};

module.exports = {
    extractPdfText,
    validateDocuments
};
