# AI Document Q&A Chatbot

An AI-powered chatbot that allows users to upload documents and ask questions about their content. It uses **Retrieval-Augmented Generation (RAG)** with Google Gemini and Pinecone to provide relevant, context-based answers from uploaded documents.

## 🌐 Live Demo

- **Frontend:** https://ai-document-chatbot.netlify.app
- **Backend:** https://ai-document-chatbot-db9d.onrender.com

## 🚀 Features

- Upload PDF, DOCX, and TXT documents.
- Upload up to 5 documents.
- Validate uploaded files.
- Extract and process document text.
- Split documents into smaller text chunks.
- Generate embeddings from document content.
- Store and search document embeddings using Pinecone.
- Ask questions about uploaded documents.
- Generate answers using Google Gemini based on relevant document content.
- Summarize uploaded documents.
- Display source document names with generated answers.
- Display answers in a readable Markdown format.
- Delete uploaded documents and their stored chunks from Pinecone.
- Maintain chat history using browser localStorage.
- Restore previous chat messages after refreshing the page.
- Clear chat messages.
- Responsive user interface.
- Automatic retry for temporary Gemini API errors.

## 🛠️ Technologies Used

### Frontend
- React.js
- Vite
- Tailwind CSS
- React Markdown
- React Toastify
- Axios

### Backend
- Node.js
- Express.js
- Multer
- PDF Parse
- Mammoth
- dotenv
- CORS

### AI and Vector Database
- Google Gemini API
- Pinecone Vector Database
- Text Embeddings
- Retrieval-Augmented Generation (RAG)

### Development Tools
- Visual Studio Code
- Postman
- Git
- GitHub

## ⚙️ How It Works

1. The user uploads PDF, DOCX, or TXT documents.
2. The React frontend sends the documents to the Express backend.
3. The backend validates and stores the uploaded documents.
4. The application extracts text from the documents.
5. The extracted text is divided into smaller chunks.
6. Embeddings are generated from the document chunks.
7. The embeddings and document metadata are stored in Pinecone.
8. When the user asks a question, the backend searches Pinecone for relevant document chunks.
9. The retrieved content and user question are sent to Google Gemini.
10. Gemini generates an answer using the retrieved document context.
11. The frontend displays the answer along with its source document names.

For summary requests, the application retrieves the available chunks from the uploaded documents and sends the content to Gemini for summarization.

## 🏗️ System Architecture

```mermaid
flowchart TD
    A[User] --> B[React Frontend]
    B --> C[Express Backend]

    C --> D[Document Upload]
    D --> E[Document Validation]
    E --> F[Text Extraction]
    F --> G[Text Chunking]
    G --> H[Generate Embeddings]
    H --> I[(Pinecone Vector Database)]

    B --> J[Ask Question]
    J --> C
    C --> K[Retrieve Relevant Chunks]
    I --> K
    K --> L[Google Gemini API]
    L --> M[Generate Answer]
    M --> N[Display Answer and Sources]
    N --> B
```

## 🔄 Question Answering Workflow

```mermaid
flowchart TD
    A[User asks a question] --> B[Backend receives question]
    B --> C[Search Pinecone]
    C --> D[Retrieve relevant document chunks]
    D --> E[Filter irrelevant results]
    E --> F[Send context and question to Gemini]
    F --> G[Generate document-based answer]
    G --> H[Identify source documents]
    H --> I[Display answer and sources]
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

### Prerequisites

Make sure the following are installed:

- Node.js
- npm
- Git
- Google Gemini API key
- Pinecone account and index

### 1. Clone the Repository

```bash
git clone https://github.com/udhaya1996v/ai-document-chatbot.git
```

### 2. Navigate to the Project Folder

```bash
cd ai-document-chatbot
```

### 3. Backend Setup

Navigate to the backend folder:

```bash
cd backend
```

Install backend dependencies:

```bash
npm install
```

### 4. Configure Backend Environment Variables

Create a `.env` file inside the `backend` folder.

Add the following configuration:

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

```text
http://localhost:5001
```

### 6. Frontend Setup

Open another terminal and navigate to the frontend folder:

```bash
cd ai-document-chatbot/frontend
```

Install frontend dependencies:

```bash
npm install
```

### 7. Configure Frontend Environment Variables

Create `.env.development` inside the `frontend` folder:

```env
VITE_API_URL=http://localhost:5001
```

For production, create `.env.production`:

```env
VITE_API_URL=https://ai-document-chatbot-db9d.onrender.com
```

The frontend uses this environment variable to connect to the backend API.

### 8. Start the Frontend

```bash
npm run dev
```

Frontend runs at:

```text
http://localhost:5173
```

Open the frontend URL in your browser to use the chatbot.

## 🔗 API Endpoints

The application uses REST APIs to communicate between the React frontend and Express backend.

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/documents/upload` | Upload documents |
| POST | `/api/documents/validate` | Validate documents |
| GET | `/api/documents/extract/:filename` | Extract document content |
| POST | `/api/documents/search` | Search relevant document content |
| POST | `/api/documents/chat` | Ask questions about uploaded documents |
| DELETE | `/api/documents/:filename` | Delete an uploaded document |

*Note: Refer to the backend route definitions for the exact implemented endpoints.*

## 🔐 Environment Variables

The backend requires the following environment variables:

| Variable | Description |
|---|---|
| `PORT` | Backend server port |
| `GEMINI_API_KEY` | Google Gemini API key |
| `PINECONE_API_KEY` | Pinecone API key |
| `PINECONE_INDEX` | Pinecone index name |

The frontend requires:

| Variable | Description |
|---|---|
| `VITE_API_URL` | Backend API base URL |

**Important Security Notes:**

- Never upload your `.env` file or API keys to GitHub.
- Keep API keys private.
- Store production credentials in your deployment platform's environment settings.
- Do not expose Gemini or Pinecone API keys in frontend code.

## 🧠 Key Concepts Used

### 1. Retrieval-Augmented Generation (RAG)

RAG combines document retrieval with AI-generated responses. Instead of relying only on the AI model's general knowledge, the application retrieves relevant information from uploaded documents and provides it as context to Gemini.

### 2. Text Embeddings

Embeddings convert text into numerical representations that help identify semantically similar content.

### 3. Pinecone Vector Database

Pinecone stores and searches document embeddings to retrieve relevant content based on user questions.

### 4. Google Gemini

Gemini uses the retrieved document context to generate clear, relevant answers and summaries.

## 🎯 Project Objective

The objective of this project is to develop an AI-powered document question-answering system that helps users understand, search, and retrieve information from uploaded documents quickly and efficiently.

By combining React, Node.js, Google Gemini, Pinecone, and Retrieval-Augmented Generation (RAG), the application provides context-based answers from document content.

## 👩‍💻 Author

**Udhaya**

GitHub: https://github.com/udhaya1996v
