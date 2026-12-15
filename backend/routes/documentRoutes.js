const fs = require("fs");
const crypto = require("crypto");
const express = require("express");
const multer = require("multer");
const path = require("path");

const {
    chatWithDocument
} = require("../controllers/chatController");

const {
    searchDocuments
} = require("../controllers/searchController");

const {
    extractPdfText,
    validateDocuments
} = require("../controllers/pdfController");

const {
    uploadDocument,
    deleteDocument
} = require("../controllers/documentController");

const router = express.Router();
const uploadDir = path.join(__dirname, "../uploads");

// Create uploads folder if it does not exist
fs.mkdirSync(uploadDir, { recursive: true });
console.log("Upload directory:", uploadDir);
console.log("Upload directory exists:", fs.existsSync(uploadDir));
// Store uploaded files
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        fs.mkdir(uploadDir, { recursive: true }, (error) => {
            if (error) {
                return cb(error);
            }

            cb(null, uploadDir);
        });
    },

    filename: (req, file, cb) => {
        const uniqueName =
            Date.now() + "-" + crypto.randomUUID() + path.extname(file.originalname);

        cb(null, uniqueName);
    }
});
// Accept PDF, DOCX and TXT files
const allowedTypes = [
    "application/pdf",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    "text/plain"
];

const fileFilter = (req, file, cb) => {
    if (allowedTypes.includes(file.mimetype)) {
        cb(null, true);
    } else {
        cb(new Error("Only PDF, DOCX and TXT files are allowed"));
    }
};

// Upload documents to disk
const upload = multer({
    storage,
    fileFilter
});

// Validate documents in memory
const validateUpload = multer({
    storage: multer.memoryStorage(),
    fileFilter
});

// API routes
router.post("/upload", upload.array("documents", 5), uploadDocument);

router.post(
    "/validate",
    validateUpload.array("documents", 5),
    validateDocuments
);

router.get("/extract/:filename", extractPdfText);

router.post("/search", searchDocuments);

router.post("/chat", chatWithDocument);

router.delete("/:filename", deleteDocument);

module.exports = router;
