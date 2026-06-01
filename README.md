# 📄 DocuChat AI — Intelligent Document Q&A Application

A full-stack AI-powered application that lets users upload documents and have natural conversations with them using Generative AI.

![Python](https://img.shields.io/badge/Python-3776AB?style=flat&logo=python&logoColor=white)
![FastAPI](https://img.shields.io/badge/FastAPI-009688?style=flat&logo=fastapi&logoColor=white)
![React](https://img.shields.io/badge/React-61DAFB?style=flat&logo=react&logoColor=black)
![Vite](https://img.shields.io/badge/Vite-646CFF?style=flat&logo=vite&logoColor=white)
![GenAI](https://img.shields.io/badge/Generative_AI-Integration-blueviolet?style=flat)

---

## 🚀 Features

- 📂 **Document Upload** — Upload PDF or text files directly from the browser
- 🤖 **AI-Powered Q&A** — Ask any question about your document and get intelligent, context-aware answers
- ⚡ **Streaming Responses** — Real-time AI responses streamed to the frontend
- 🧠 **Smart Chunking** — Documents are chunked intelligently to fit within AI model context limits
- 🔄 **Conversation History** — Multi-turn conversations with memory of previous questions
- 📱 **Responsive UI** — Clean, modern interface built with React.js and Vite

---

## 🏗️ Project Structure

```
DocuChat-AI/
├── backend/                  # Python FastAPI backend
│   ├── core/                 # Document processing and AI logic
│   │   ├── chunker.py        # Document chunking strategy
│   │   ├── retriever.py      # Context retrieval logic
│   │   └── ai_handler.py     # Generative AI integration
│   ├── routes/               # API route definitions
│   │   ├── upload.py         # Document upload endpoint
│   │   └── chat.py           # Chat/query endpoint
│   ├── models/               # Pydantic request/response models
│   ├── main.py               # FastAPI entry point
│   └── requirements.txt      # Python dependencies
├── frontend/                 # React.js + Vite frontend
│   ├── src/
│   │   ├── components/       # UI components (ChatBox, FileUpload, Message)
│   │   ├── services/         # Axios API calls
│   │   └── App.tsx           # Main app
│   └── package.json
├── .gitignore
└── README.md
```

---

## ⚙️ Setup Instructions

### Prerequisites
- Python 3.8+
- Node.js v16+
- A Generative AI API key (Google Gemini / OpenAI)

### 1. Clone the repository
```bash
git clone https://github.com/kbsubramanyasharma/DocuChat-AI.git
cd DocuChat-AI
```

### 2. Backend Setup
```bash
cd backend
pip install -r requirements.txt
```

Create a `.env` file in the backend folder:
```
AI_API_KEY=your_api_key_here
```

Run the server:
```bash
uvicorn main:app --reload
```
Backend runs at: `http://localhost:8000`
API docs at: `http://localhost:8000/docs`

### 3. Frontend Setup
```bash
cd frontend
npm install
npm run dev
```
Frontend runs at: `http://localhost:5173`

---

## 🔌 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/upload` | Upload a PDF or text document |
| POST | `/chat` | Ask a question about the uploaded document |
| GET | `/history` | Get conversation history |
| DELETE | `/reset` | Clear document and conversation |

---

## 🧠 How It Works

```
User uploads document
        ↓
Document is split into chunks (chunker.py)
        ↓
User asks a question
        ↓
Relevant chunks are retrieved based on the query
        ↓
Chunks + question sent to Generative AI model
        ↓
AI generates a context-aware answer
        ↓
Answer streamed back to the React frontend
```

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|------------|
| Backend | Python, FastAPI |
| AI Integration | Generative AI API (Gemini / OpenAI) |
| Document Processing | Custom chunking + retrieval logic |
| Frontend | React.js, TypeScript, Vite |
| API Communication | Axios, REST |
| Tools | Git, Postman, VS Code |

---

## 📸 Screenshots

> *Coming soon — will add after deployment*

---

## 🔮 Future Improvements

- [ ] Deploy on AWS (EC2 + S3 for document storage)
- [ ] Support multiple document uploads simultaneously
- [ ] Add vector database (ChromaDB / Pinecone) for better retrieval
- [ ] User authentication with JWT
- [ ] Export conversation as PDF

---

## 👤 Author

**Subrahmanya Sharma K B**
- GitHub: [@kbsubramanyasharma](https://github.com/kbsubramanyasharma)
- LinkedIn: [subrahmanyasharma-kb](https://www.linkedin.com/in/subrahmanyasharma-kb)
- Email: subrahmanyasharmakb@gmail.com

---

## 📄 License

This project is licensed under the MIT License.
