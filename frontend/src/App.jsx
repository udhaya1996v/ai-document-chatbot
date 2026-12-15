import ReactMarkdown from "react-markdown";
import { useState, useRef, useEffect } from "react";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const API_URL = import.meta.env.VITE_API_URL;

function App() {
  const [files, setFiles] = useState([]);
  // Restore uploaded document names after refresh
  const [filenames, setFilenames] = useState(() => {
    return JSON.parse(localStorage.getItem("uploadedFilenames") || "[]");
  });

  const [storageFilenames, setStorageFilenames] = useState(() => {
    return JSON.parse(localStorage.getItem("storageFilenames") || "[]");
  });
  const [question, setQuestion] = useState("");

  const [loading, setLoading] = useState(false);
  const [validatingFiles, setValidatingFiles] = useState(false);
  const [chatLoading, setChatLoading] = useState(false);
  const [deletingFilename, setDeletingFilename] = useState(null);
  const suggestedQuestions = [
    "Summarize the uploaded document",
    "What are the main points discussed?",
    "What are the key takeaways?",
  ];

  
const [messages, setMessages] = useState(() => {
  try {
    const savedMessages = JSON.parse(
      localStorage.getItem("chatMessages") || "[]"
    );

    // Detect a question that was waiting for an AI response
    if (
      savedMessages.length > 0 &&
      savedMessages[savedMessages.length - 1].type === "user"
    ) {
      savedMessages.push({
        type: "bot",
        text: "Your previous request was interrupted by a page refresh. Please ask the question again.",
        time: new Date().toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        }),
      });
    }

    return savedMessages;
  } catch (error) {
    console.error("Error loading chat:", error);
    return [];
  }
});


 const chatMessagesRef = useRef(null);
  const fileInputRef = useRef(null);
  const questionSectionRef = useRef(null);

  // Scroll to the latest chat message
 useEffect(() => {
  const chatBox = chatMessagesRef.current;

  if (chatBox) {
    chatBox.scrollTo({
      top: chatBox.scrollHeight,
      behavior: "smooth",
    });
  }
}, [messages, chatLoading]);

  // Save chat messages in browser storage
  useEffect(() => {
    localStorage.setItem("chatMessages", JSON.stringify(messages));
  }, [messages]);

  // Save uploaded document details in browser storage
  useEffect(() => {
    localStorage.setItem("uploadedFilenames", JSON.stringify(filenames));
    localStorage.setItem("storageFilenames", JSON.stringify(storageFilenames));
  }, [filenames, storageFilenames]);

  // Clear chat messages
  const handleClearChat = () => {
    setMessages([]);
    setQuestion("");
  };

  // Copy AI answer
  const handleCopyAnswer = async (text) => {
    try {
      await navigator.clipboard.writeText(text);
      toast.success("Answer copied successfully!");
    } catch (error) {
      toast.error("Unable to copy answer");
    }
  };

  // Clear uploaded document list
  const handleClearDocuments = () => {
    setFiles([]);
    setFilenames([]);
    setStorageFilenames([]);
  };

  const handleDeleteDocument = async (filename, index) => {
    const confirmed = window.confirm(
      `Are you sure you want to permanently delete "${filenames[index]}"?`,
    );

    if (!confirmed) return;

    try {
      setDeletingFilename(filename);

      const response = await fetch(
          `${API_URL}/api/documents/${encodeURIComponent(filename)}`,
        {
          method: "DELETE",
        },
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Document deletion failed");
      }

      // Remove only the selected document
      setFilenames((prev) => prev.filter((_, i) => i !== index));

      setStorageFilenames((prev) => prev.filter((_, i) => i !== index));

      toast.success("Document deleted permanently!");
    } catch (error) {
      console.error("Delete document error:", error);
      toast.error(error.message || "Unable to delete document");
    } finally {
      setDeletingFilename(null);
    }
  };

  // Validate and add selected documents
  const addSelectedFiles = async (selectedFiles) => {
  if (validatingFiles) return;

  // Allow only PDF, DOCX and TXT files
  const allowedExtensions = [".pdf", ".docx", ".txt"];

  const invalidFiles = selectedFiles.filter((file) => {
    const extension = file.name
      .slice(file.name.lastIndexOf("."))
      .toLowerCase();

    return !allowedExtensions.includes(extension);
  });

  if (invalidFiles.length > 0) {
    toast.error("Only PDF, DOCX and TXT files are allowed.");
    return;
  }

    const newFiles = [];
    let hasDuplicate = false;

    // Check duplicate filenames
    selectedFiles.forEach((file) => {
      const alreadyExists = files.some(
        (existingFile) => existingFile.name === file.name,
      );

      const alreadyInSelection = newFiles.some(
        (newFile) => newFile.name === file.name,
      );

      if (alreadyExists || alreadyInSelection) {
        hasDuplicate = true;
        return;
      }

      newFiles.push(file);
    });

    if (hasDuplicate) {
      toast.warning("This file is already selected!");
    }

    if (newFiles.length === 0) return;

    // Check available file slots
    const availableSlots = Math.max(0, 5 - filenames.length - files.length);

    if (availableSlots === 0) {
      toast.warning("Maximum 5 files allowed!");
      return;
    }

    if (newFiles.length > availableSlots) {
      toast.warning("Maximum 5 files allowed!");
    }

    const filesToValidate = newFiles.slice(0, availableSlots);

    // Send files to backend validation endpoint
    const formData = new FormData();

    filesToValidate.forEach((file) => {
      formData.append("documents", file);
    });

    try {
      setValidatingFiles(true);

      const response = await fetch(
       `${API_URL}/api/documents/validate`,
        {
          method: "POST",
          body: formData,
        },
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Document validation failed");
      }

      const validFiles = [];
      let invalidCount = 0;

      // Add only valid documents
      data.results.forEach((result) => {
        const file = filesToValidate[result.index];

        if (!file) return;

        if (result.valid) {
          validFiles.push(file);
        } else {
          invalidCount++;

          toast.error(`${file.name}: ${result.message}`);
        }
      });

      if (validFiles.length > 0) {
        setFiles((prevFiles) => [...prevFiles, ...validFiles]);

        toast.success(`${validFiles.length} valid document(s) added!`);
      }

      if (invalidCount > 0) {
        console.log(`${invalidCount} invalid document(s) rejected.`);
      }
    } catch (error) {
      toast.error(error.message);
    } finally {
      setValidatingFiles(false);
    }
  };

  // Normal file selection
  const handleFileChange = async (e) => {
    const selectedFiles = Array.from(e.target.files);

    e.target.value = "";

    await addSelectedFiles(selectedFiles);
  };

  // Drag and drop
  const handleDrop = async (e) => {
    e.preventDefault();
    e.stopPropagation();

    const droppedFiles = Array.from(e.dataTransfer.files);

    if (droppedFiles.length === 0) {
      toast.warning("No files detected");
      return;
    }

    await addSelectedFiles(droppedFiles);
  };

  // Upload documents
  const handleUpload = async () => {
    if (files.length === 0) {
      toast.warning("Please select at least one document");
      return;
    }

    if (files.length > 5) {
      toast.warning("You can upload a maximum of 5 documents");
      return;
    }

    const formData = new FormData();

    files.forEach((file) => {
      formData.append("documents", file);
    });

    try {
      setLoading(true);

      const response = await fetch(
     `${API_URL}/api/documents/upload`,
        {
          method: "POST",
          body: formData,
        },
      );

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(data.message || "Document upload failed");
      }

      const uploadedNames = [];
      const uploadedStorageFilenames = [];
      const failedFiles = [];
console.log("Files returned by backend:", data.files);
      // Process each uploaded document separately
      for (const uploadedFile of data.files) {
        try {
          const extractResponse = await fetch(
          `${API_URL}/api/documents/extract/${encodeURIComponent(uploadedFile.filename)}?originalName=${encodeURIComponent(uploadedFile.originalName)}`
          );

          const extractData = await extractResponse.json();

          if (!extractResponse.ok) {
            failedFiles.push({
              name: uploadedFile.originalName,
              message: extractData.message,
            });

            continue;
          }

          uploadedNames.push(uploadedFile.originalName);
          uploadedStorageFilenames.push(uploadedFile.filename);
        } catch (error) {
          failedFiles.push({
            name: uploadedFile.originalName,
            message: error.message,
          });
        }
      }

      // Keep only successfully processed documents
      setFilenames((prev) => [...prev, ...uploadedNames]);

      setStorageFilenames((prev) => [...prev, ...uploadedStorageFilenames]);

      // Remove processed and rejected files from selection
      setFiles([]);

     if (uploadedNames.length > 0) {
  toast.success(
    `${uploadedNames.length} document(s) uploaded successfully!`,
  );

        setTimeout(() => {
          questionSectionRef.current?.scrollIntoView({
            behavior: "smooth",
            block: "start",
          });
        }, 300);
      }

      if (failedFiles.length > 0) {
        failedFiles.forEach((file) => {
          toast.error(`${file.name}: ${file.message}`);
        });
      }

      if (uploadedNames.length === 0 && failedFiles.length === 0) {
        toast.error("No documents were processed.");
      }
    } catch (error) {
      toast.error(error.message);
    } finally {
      setLoading(false);
    }
  };

  // Ask chatbot a question
  const handleAskQuestion = async () => {
    if (!question.trim()) return;

    if (filenames.length === 0) {
      toast.warning("Please upload a document first");
      return;
    }

    if (!question.trim() || !/[a-zA-Z0-9]/.test(question)) {
      toast.warning("Please enter a valid question");
      return;
    }

    const currentQuestion = question;

   
const userMessage = {
  type: "user",
  text: currentQuestion,
  time: new Date().toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  }),
};

const updatedMessages = [...messages, userMessage];

localStorage.setItem(
  "chatMessages",
  JSON.stringify(updatedMessages)
);

setMessages(updatedMessages);

    setQuestion("");

    try {
      setChatLoading(true);

      const response = await fetch(`${API_URL}/api/documents/chat`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          question: currentQuestion,
          filenames: storageFilenames,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to get answer");
      }

      setMessages((prev) => [
        ...prev,
        {
          type: "bot",
          text: data.answer,
          sources: data.sources || [],
          time: new Date().toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
          }),
        },
      ]);
    } catch (error) {
      toast.error(
        error.message === "Failed to fetch"
          ? "Unable to connect to the server. Please try again later."
          : error.message,
      );

      setMessages((prev) => [
        ...prev,
        {
          type: "bot",
          text: `Error: ${error.message}`,
        },
      ]);
    } finally {
      setChatLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-100 via-indigo-50 to-purple-100">
      <ToastContainer position="top-center" autoClose={2000} theme="colored" />

      {/* Header */}
      <header className="relative overflow-hidden bg-gradient-to-r from-slate-950 via-blue-950 to-indigo-950 px-6 py-12 text-center text-white shadow-xl">
        <div className="absolute inset-0 bg-gradient-to-t from-blue-500/10 to-transparent"></div>

        <div className="relative z-10">
          <div className="mb-4 text-5xl">🤖</div>

          <h1 className="text-3xl font-extrabold tracking-tight md:text-5xl">
            AI Document <span className="text-blue-400">Q&A</span> Chatbot
          </h1>

          <p className="mx-auto mt-4 max-w-2xl text-sm leading-7 text-slate-300 md:text-base">
            Upload your documents and get intelligent answers powered by AI,
            embeddings and Retrieval-Augmented Generation.
          </p>

          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <span className="rounded-full border border-blue-400/30 bg-blue-400/10 px-4 py-2 text-xs font-medium text-blue-200">
              📄 PDF / DOCX / TXT
            </span>

            <span className="rounded-full border border-indigo-400/30 bg-indigo-400/10 px-4 py-2 text-xs font-medium text-indigo-200">
              🧠 AI Powered
            </span>

            <span className="rounded-full border border-purple-400/30 bg-purple-400/10 px-4 py-2 text-xs font-medium text-purple-200">
              🔍 Smart Search
            </span>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-8 px-5 py-10 md:py-12">
        {/* Upload Section */}
        <section className="rounded-2xl border border-blue-200 bg-white/90 p-6 shadow-xl shadow-blue-200/40 backdrop-blur md:p-8">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-blue-100 p-3 text-2xl">📂</div>

              <div>
                <h2 className="text-xl font-bold text-slate-800">
                  Upload Documents
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  Add documents to your AI knowledge base
                </p>
              </div>
            </div>

            <button
              onClick={handleClearDocuments}
              disabled={
                validatingFiles ||
                loading ||
                (files.length === 0 && filenames.length === 0)
              }
              className="rounded-lg bg-red-100 px-4 py-2 text-sm font-semibold text-red-700 transition hover:bg-red-200 disabled:cursor-not-allowed disabled:opacity-50"
            >
              🗑️ Clear Documents
            </button>
          </div>

          <div
            onClick={(e) => {
              if (e.target.closest("button, input")) return;
              if (!validatingFiles && !loading) {
                fileInputRef.current?.click();
              }
            }}
            onDragEnter={(e) => e.preventDefault()}
            onDragOver={(e) => {
              e.preventDefault();
              e.stopPropagation();
            }}
            onDrop={handleDrop}
            className="cursor-pointer rounded-2xl border-2 border-dashed border-blue-300 bg-blue-50/70 p-8 text-center transition hover:border-blue-500 hover:bg-blue-50"
          >
            <div className="mb-4 text-5xl">☁️</div>

            <h3 className="font-semibold text-slate-800">
              Drag & Drop Your Documents Here
            </h3>

            <p className="mt-2 text-sm font-medium text-blue-600">
              Or click below to browse files
            </p>

            <p className="mt-2 text-sm text-slate-500">
              PDF, Word or TXT files · Maximum 5 files
            </p>

            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf,.docx,.txt,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,text/plain"
              multiple
              onChange={handleFileChange}
              disabled={validatingFiles || loading}
              className="mx-auto mt-5 block w-full max-w-sm text-sm text-slate-600 file:mr-4 file:rounded-lg file:border-0 file:bg-blue-600 file:px-4 file:py-2 file:font-semibold file:text-white file:transition hover:file:bg-blue-700"
            />

            {validatingFiles && (
              <p className="mt-4 text-sm font-semibold text-blue-600">
                ⏳ Validating documents. Please wait...
              </p>
            )}

            {files.length > 0 && (
              <div className="mt-6 text-left">
                <p className="mb-3 font-semibold text-slate-700">
                  Selected Documents ({files.length}/5)
                </p>

                {files.map((file, index) => (
                  <div
                    key={index}
                    className="mb-2 flex items-center justify-between rounded-xl border border-slate-200 bg-white p-3 shadow-sm"
                  >
                    <p className="min-w-0 truncate text-sm text-slate-700">
                      📄 {file.name}
                    </p>

                    <button
                      type="button"
                      disabled={validatingFiles || loading}
                      onClick={() => {
                        setFiles((prevFiles) =>
                          prevFiles.filter((_, i) => i !== index),
                        );
                      }}
                      className="ml-3 rounded-lg px-3 py-1 text-red-500 hover:bg-red-50 disabled:opacity-50"
                      title="Remove document"
                    >
                      ✕
                    </button>
                  </div>
                ))}
              </div>
            )}

            <button
              onClick={handleUpload}
              disabled={loading || validatingFiles || files.length === 0}
              className="mt-6 w-full max-w-xs rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-7 py-3 font-semibold text-white shadow-md transition hover:-translate-y-0.5 hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-50"
            >
              {validatingFiles
                ? "Validating documents..."
                : loading
                  ? "Processing documents..."
                  : "⬆ Upload Documents"}
            </button>
          </div>

          {filenames.length > 0 && (
            <div className="mt-5 rounded-xl border border-green-200 bg-green-50 p-4">
              <p className="mb-2 font-semibold text-green-800">
                ✓ {filenames.length} document(s) processed successfully!
              </p>

              {filenames.map((name, index) => (
                <div
                  key={storageFilenames[index]}
                  className="mt-2 flex items-center justify-between gap-3 rounded-lg bg-green-50 px-3 py-2"
                >
                  <p className="min-w-0 break-words text-sm text-green-700">
                    📄 {name}
                  </p>

                  <button
                    onClick={() =>
                      handleDeleteDocument(storageFilenames[index], index)
                    }
                    disabled={deletingFilename !== null}
                    className="flex-shrink-0 rounded-lg bg-red-100 px-3 py-1.5 text-xs font-semibold text-red-700 transition hover:bg-red-200 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {deletingFilename === storageFilenames[index]
                      ? "Deleting..."
                      : "🗑️ Delete"}
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Chat Section */}
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-lg shadow-slate-200/50">
          {/* Chat Header */}
          <div className="flex items-center gap-3 border-b border-slate-200 bg-slate-50 px-6 py-5">
            <div className="rounded-xl bg-indigo-100 p-3 text-2xl">🤖</div>

            <div>
              <h2 className="text-xl font-bold text-slate-800">AI Assistant</h2>

              <p className="text-sm text-slate-500">
                Ask questions from your uploaded documents
              </p>
            </div>

            <div className="flex-shrink-0 rounded-full bg-green-100 px-3 py-1 text-xs font-semibold text-green-700">
              ● Ready
            </div>

            <button
              onClick={handleClearChat}
              disabled={messages.length === 0}
              className="ml-auto rounded-lg bg-red-100 px-4 py-2 text-sm font-semibold text-red-700 transition hover:bg-red-200 disabled:cursor-not-allowed disabled:opacity-50"
            >
              🗑️ Clear Chat
            </button>
          </div>

          {/* Messages */}
          <div
            ref={chatMessagesRef}
            className="flex min-h-80 max-h-[500px] flex-col gap-5 overflow-y-auto bg-gradient-to-br from-blue-50 to-indigo-100 p-5 md:p-7"
          >
            {messages.length === 0 && (
              <div className="m-auto max-w-md py-10 text-center">
                <div className="mb-4 text-6xl">💬</div>

                <h3 className="text-lg font-bold text-slate-800">
                  Welcome to AI Document Chatbot!
                </h3>

                <p className="mt-2 text-sm leading-6 text-slate-500">
                  Upload your documents and ask anything about their content.
                  Your AI assistant is ready to help.
                </p>
              </div>
            )}

            {messages.map((message, index) => (
              <div
                key={index}
                className={`max-w-[90%] rounded-2xl p-4 shadow-sm md:max-w-[80%] ${
                  message.type === "user"
                    ? "self-end rounded-br-sm bg-gradient-to-r from-blue-600 to-indigo-600 text-white"
                    : "self-start rounded-bl-sm border border-slate-200 bg-white text-slate-800"
                }`}
              >
                <div className="mb-2 flex items-center justify-between gap-4">
                  <strong className="text-xs font-bold opacity-80">
                    {message.type === "user" ? "You" : "🤖 AI Assistant"}
                  </strong>

                  <span className="text-[10px] opacity-60">{message.time}</span>
                </div>

                <div className="break-words text-sm leading-7 [&_h1]:my-3 [&_h1]:text-xl [&_h2]:my-3 [&_h2]:text-lg [&_p]:my-2 [&_ul]:my-2 [&_ul]:list-disc [&_ul]:pl-6 [&_ol]:my-2 [&_ol]:list-decimal [&_ol]:pl-6 [&_li]:my-1 [&_strong]:font-bold [&_pre]:my-3 [&_pre]:overflow-x-auto [&_pre]:rounded-lg [&_pre]:bg-slate-900 [&_pre]:p-3 [&_pre]:text-white [&_code]:rounded [&_code]:bg-slate-200 [&_code]:px-1 [&_code]:text-slate-900">
                  <ReactMarkdown>{message.text}</ReactMarkdown>

                  {message.type === "bot" &&
                    !message.text.startsWith("Error:") && (
                      <button
                        onClick={() => handleCopyAnswer(message.text)}
                        className="mt-3 rounded-lg bg-blue-100 px-3 py-2 text-xs font-semibold text-blue-700 transition hover:bg-blue-200"
                      >
                        📋 Copy Answer
                      </button>
                    )}

                  {message.type === "bot" && message.sources?.length > 0 && (
                    <div className="mt-4 border-t border-slate-200 pt-3">
                      <p className="mb-2 text-xs font-bold text-slate-600">
                        📚 Source Documents ({message.sources.length})
                      </p>

                      {message.sources.map((source, i) => (
                        <p key={i} className="mb-1 text-xs text-blue-600">
                          📄 {source}
                        </p>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}

            {chatLoading && (
              <div className="self-start rounded-xl border border-blue-200 bg-blue-50 px-5 py-4 text-sm text-blue-700 shadow-sm">
                <div className="flex items-center gap-3">
                  <span className="animate-spin text-xl">⏳</span>

                  <div>
                    <p className="font-semibold">
                      🤖 Generating your answer...
                    </p>

                    <p className="mt-1 text-xs text-blue-500">
                      Please wait while AI reads and analyzes your document.
                    </p>
                  </div>
                </div>
              </div>
            )}
         
          </div>

          {/* Suggested Questions */}
          <div className="border-t border-slate-200 bg-white p-4">
            <p className="mb-3 text-sm font-semibold text-slate-700">
              💡 Suggested Questions
            </p>

            <div className="flex flex-wrap gap-2">
              {suggestedQuestions.map((item, index) => (
                <button
                  key={index}
                  onClick={() => setQuestion(item)}
                  className="rounded-full border border-blue-200 bg-blue-50 px-4 py-2 text-xs text-blue-700 transition hover:bg-blue-100"
                >
                  {item}
                </button>
              ))}
            </div>
          </div>

          {/* Question Input */}
          <div
            ref={questionSectionRef}
            className="border-t border-slate-200 bg-white p-5 md:p-6"
          >
            <div className="flex flex-col gap-3 sm:flex-row">
              <input
                type="text"
                placeholder="Ask something about your documents..."
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !chatLoading) {
                    handleAskQuestion();
                  }
                }}
                disabled={chatLoading}
                className="min-w-0 flex-1 rounded-xl border border-slate-300 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-slate-100"
              />

              <button
                onClick={handleAskQuestion}
                disabled={chatLoading || !question.trim()}
                className="rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-8 py-3 text-sm font-semibold text-white shadow-md transition hover:-translate-y-0.5 hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-50"
              >
                {chatLoading ? "Generating Answer..." : "➤ Ask Question"}
              </button>
            </div>

            <p className="mt-3 text-center text-xs text-slate-400">
              AI answers are generated using your uploaded documents.
            </p>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="relative mt-12 overflow-hidden bg-gradient-to-r from-slate-950 via-blue-900 to-indigo-900 px-5 py-10 text-center text-white">
        <div className="absolute -left-16 -top-16 h-48 w-48 rounded-full bg-blue-400/20 blur-3xl"></div>
        <div className="absolute -bottom-16 -right-16 h-48 w-48 rounded-full bg-purple-400/20 blur-3xl"></div>

        <div className="relative z-10">
          <div className="mb-3 text-4xl">🤖</div>

          <h3 className="text-xl font-bold tracking-wide">
            AI Document Q&A Chatbot
          </h3>

          <p className="mx-auto mt-3 max-w-xl text-sm leading-6 text-blue-100">
            Ask questions, explore your documents, and get intelligent answers
            powered by Artificial Intelligence.
          </p>

          <div className="mt-5 flex flex-wrap justify-center gap-3">
            <span className="rounded-full border border-blue-300/30 bg-blue-400/10 px-4 py-2 text-xs text-blue-100">
              📄 Document Processing
            </span>

            <span className="rounded-full border border-purple-300/30 bg-purple-400/10 px-4 py-2 text-xs text-purple-100">
              🧠 Gemini AI
            </span>

            <span className="rounded-full border border-indigo-300/30 bg-indigo-400/10 px-4 py-2 text-xs text-indigo-100">
              🔍 RAG Technology
            </span>
          </div>

          <div className="mx-auto mt-7 h-px max-w-3xl bg-white/20"></div>

          <p className="mt-5 text-xs text-blue-200">
            Built with React • Node.js • Express • Pinecone • Gemini
          </p>

          <p className="mt-2 text-xs text-blue-300/70">
            © 2026 AI Document Q&A Chatbot. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}

export default App;
