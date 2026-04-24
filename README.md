# DocuChat AI

DocuChat AI is a full-stack, cloud-powered application that allows users to upload PDF documents and ask questions about their content in a beautiful, ChatGPT-like interface. 

It uses cutting-edge **Retrieval-Augmented Generation (RAG)** powered by Google's Gemini models and MongoDB Atlas Vector Search.

## 🌊 Project Flow Architecture

The application seamlessly connects a React Frontend to a FastAPI Backend, chaining together AI models to provide intelligent answers.

### 1. Document Ingestion Flow
When you upload a document, here is what happens behind the scenes:
1. **Frontend**: The user selects a PDF and clicks "Process Document". The React app sends a `multipart/form-data` request containing the physical file to the backend `/upload-document` endpoint.
2. **Text Extraction**: The FastAPI backend receives the file and uses `PyPDF2` to read all the text within the PDF.
3. **Chunking**: The extracted text is then sliced into smaller, manageable "chunks" (approx. 1000 characters each). This ensures we can pinpoint specific areas of the document later.
4. **Embedding Generation**: Each chunk is passed to the **Gemini Embedding Model** (`models/gemini-embedding-001`), which converts the text paragraphs into high-dimensional vectors (arrays of floating-point numbers representing the semantic meaning).
5. **Database Storage**: These chunks—along with their new mathematical vector representations—are saved securely to a **MongoDB Atlas Cluster**.

### 2. Conversational Q&A Flow
When a user asks a question in the chat interface:
1. **Frontend**: The question is sent via a POST request from the chat interface to the backend `/ask-question` endpoint.
2. **Vectorizing the Question**: The backend takes the raw question string and asks the Gemini Embedding Model to turn it into a mathematical vector as well.
3. **Semantic Search**: The backend performs a custom **Vector Search** inside MongoDB Atlas. The database quickly compares the "Question Vector" against all our stored "Document Vectors" to find the 3 chunks of text whose meaning is mathematically closest to the question.
4. **Context Gathering**: The top 3 matching chunks are extracted from the database and combined into a single "Context" block.
5. **Generation**: The context block and the original user question are combined in a strict prompt template. This prompt is sent to the **Gemini 2.5 Flash** model. 
6. **Response**: Gemini parses the context, answers the prompt accurately, and returns its reply, which streams down to the user's chat screen!

## 💻 Tech Stack

* **Frontend**: React, Vite, Modern Vanilla CSS (Glassmorphism layout)
* **Backend**: FastAPI (Python)
* **AI & LLM**: Google Gemini (`gemini-2.5-flash`, `gemini-embedding-001`)
* **Vector Database**: MongoDB Atlas

## 🚀 Running the Project

Ensure you have your `.env` configured inside your `backend/` directory containing your `GEMINI_API_KEY` and `MONGO_URI`.

**Start the Backend:**
```bash
cd backend
# Create/activate virtual environment if you haven't
pip install -r requirements.txt
uvicorn main:app --reload
```

**Start the Frontend:**
```bash
cd frontend
npm install
npm run dev
```
