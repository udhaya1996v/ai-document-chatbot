# AI Document Q&A Chatbot

An AI-powered chatbot that allows users to upload documents and ask questions about their content. It uses **Retrieval-Augmented Generation (RAG)** with Google Gemini and Pinecone to provide relevant answers based on uploaded documents.

## 🚀 Features

- Upload PDF, DOCX, and TXT documents.
- Upload up to 5 documents.
- Extract and process document text.
- Split documents into smaller text chunks.
- Generate embeddings from document content.
- Store and search document embeddings using Pinecone.
- Ask questions about uploaded documents.
- Generate answers based on relevant document content.
- Summarize uploaded documents.
- Display answers in a readable format.
- Delete uploaded documents and their stored chunks.
- Clear chat messages.
- Responsive user interface.

## 🛠️ Technologies Used

### Frontend
- React.js
- Vite
- Tailwind CSS
- React Markdown
- React Toastify

### Backend
- Node.js
- Express.js
- Multer
- PDF Parse
- Mammoth

### AI and Vector Database
- Google Gemini API
- Pinecone Vector Database
- Text Embeddings
- Retrieval-Augmented Generation (RAG)

## ⚙️ How It Works

1. The user uploads PDF, DOCX, or TXT documents.
2. The backend receives and stores the uploaded documents.
3. The application extracts text from the documents.
4. The extracted text is divided into smaller chunks.
5. Embeddings are generated for each text chunk.
6. The embeddings and document metadata are stored in Pinecone.
7. When the user asks a question, the application searches Pinecone for relevant chunks.
8. The retrieved content and question are sent to Google Gemini to generate an answer based on the uploaded documents.

## 🏗️ System Architecture

```mermaid
flowchart TD
    A[User] --> B[React Frontend]
    B --> C[Express Backend]

    C --> D[Document Upload]
    D --> E[Text Extraction]
    E --> F[Text Chunking]
    F --> G[Generate Embeddings]
    G --> H[(Pinecone Vector Database)]

    B --> I[Ask Question]
    I --> C
    C --> J[Retrieve Relevant Chunks]
    H --> J
    J --> K[Google Gemini]
    K --> L[Generate Answer]
    L --> B
    B --> M[Display Answer]
```

## 🔄 Question Answering Workflow

```mermaid
flowchart TD
    A[User asks a question] --> B[Backend receives question]
    B --> C[Search Pinecone]
    C --> D[Retrieve relevant document chunks]
    D --> E[Send context and question to Gemini]
    E --> F[Generate document-based answer]
    F --> G[Display answer to user]
```

## 📁 Project Structure

```text
ai-document-chatbot/
│
├── backend/
│   ├── controllers/
│   │   ├── chatController.js
│   │   ├── documentController.js
│   │   ├── pdfController.js
│   │   └── searchController.js
│   │
│   ├── routes/
│   │   └── documentRoutes.js
│   │
│   ├── utils/
│   │   ├── embedding.js
│   │   ├── gemini.js
│   │   ├── pinecone.js
│   │   └── textChunker.js
│   │
│   ├── uploads/
│   ├── .gitignore
│   ├── package.json
│   ├── package-lock.json
│   └── server.js
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── App.jsx
│   │   ├── App.css
│   │   ├── index.css
│   │   └── main.jsx
│   │
│   ├── index.html
│   ├── eslint.config.js
│   ├── .gitignore
│   ├── package.json
│   └── package-lock.json
│
├── .gitignore
└── README.md
```

## 💻 Installation and Setup

### 1. Clone the Repository

```bash
git clone https://github.com/udhaya1996v/ai-document-chatbot.git
```

### 2. Navigate to the Backend

```bash
cd ai-document-chatbot/backend
```

### 3. Install Backend Dependencies

```bash
npm install
```

### 4. Configure Environment Variables

Create a `.env` file inside the `backend` folder and add:

```env
PORT=5001
GEMINI_API_KEY=your_gemini_api_key
PINECONE_API_KEY=your_pinecone_api_key
PINECONE_INDEX=your_pinecone_index_name
```

Replace the placeholder values with your actual API keys and Pinecone index name.

### 5. Start the Backend Server

```bash
npm run dev
```

Backend runs at:

`http://localhost:5001`

### 6. Navigate to the Frontend

Open another terminal:

```bash
cd ai-document-chatbot/frontend
```

### 7. Install Frontend Dependencies

```bash
npm install
```

### 8. Start the Frontend

```bash
npm run dev
```

Frontend runs at:

`http://localhost:5173`

## 🔗 API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/documents/upload` | Upload documents |
| POST | `/api/documents/validate` | Validate documents |
| GET | `/api/documents/extract/:filename` | Extract document content |
| POST | `/api/documents/search` | Search relevant document content |
| POST | `/api/documents/chat` | Ask questions about documents |
| DELETE | `/api/documents/:filename` | Delete an uploaded document |

## 🔐 Environment Variables

The backend requires the following environment variables:

| Variable | Description |
|---|---|
| `PORT` | Backend server port |
| `GEMINI_API_KEY` | Google Gemini API key |
| `PINECONE_API_KEY` | Pinecone API key |
| `PINECONE_INDEX` | Pinecone index name |

**Important:** Never upload your `.env` file or API keys to GitHub. Keep your credentials private.

## 🎯 Project Objective

The objective of this project is to develop an AI-powered document question-answering system that helps users understand and retrieve information from uploaded documents quickly and efficiently.

By combining React, Node.js, Google Gemini, Pinecone, and Retrieval-Augmented Generation (RAG), the application provides context-based answers from document content.

## 👩‍💻 Author

**Udhaya**

GitHub: https://github.com/udhaya1996v