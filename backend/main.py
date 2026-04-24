from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware # THIS IS THE LINE YOU WERE MISSING
from pymongo import MongoClient
import google.generativeai as genai
import os
import io
import PyPDF2
from dotenv import load_dotenv

# 1. Setup and Configurations
load_dotenv(override=True) 

app = FastAPI(title="DocuChat AI Backend (Cloud Edition)")

# CORS Configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], 
    allow_credentials=True,
    allow_methods=["*"], 
    allow_headers=["*"],
)

MONGO_URI = os.getenv("MONGO_URI")
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")

# Configure Gemini
try:
    genai.configure(api_key=GEMINI_API_KEY)
    print("✅ Gemini API configured.")
except Exception as e:
    print(f"❌ Failed to configure Gemini: {e}")

# Connect to MongoDB Atlas Cloud
try:
    client = MongoClient(MONGO_URI)
    db = client.get_default_database()
    collection = db["documents"] 
    print(f"✅ Connected to Cloud MongoDB! Database: {db.name}")
except Exception as e:
    print(f"❌ Failed to connect to MongoDB: {e}")


# 2. Helper Function
def get_embedding(text: str):
    """Turns text into an array of numbers using Gemini."""
    try:
        result = genai.embed_content(
            model="models/gemini-embedding-001",
            content=text,
            task_type="retrieval_document"
        )
        return result['embedding']
    except Exception as e:
        print(f"Error generating embedding: {e}")
        return None


# 3. API Endpoints
@app.get("/")
async def root():
    return {"status": "success", "message": "Cloud Backend is running!"}

@app.post("/upload-document")
async def upload_document(file: UploadFile = File(...)):
    """Extracts text, chunks it, embeds it, and saves to MongoDB Atlas."""
    if not file.filename.endswith(".pdf"):
        raise HTTPException(status_code=400, detail="Only PDF files are allowed.")
    
    try:
        # Extract Text
        file_content = await file.read()
        pdf_reader = PyPDF2.PdfReader(io.BytesIO(file_content))
        extracted_text = ""
        for page in pdf_reader.pages:
            text = page.extract_text()
            if text:
                extracted_text += text
                
        extracted_text = " ".join(extracted_text.split())
        
        # Chunk the Text
        chunk_size = 1000
        chunks = [extracted_text[i:i+chunk_size] for i in range(0, len(extracted_text), chunk_size)]
        
        # Embed and Save to Cloud
        saved_count = 0
        for i, chunk in enumerate(chunks):
            if not chunk.strip():
                continue
                
            vector = get_embedding(chunk)
            
            if vector:
                db_record = {
                    "filename": file.filename,
                    "chunk_id": i,
                    "text": chunk,
                    "embedding": vector
                }
                collection.insert_one(db_record)
                saved_count += 1
                
        return {
            "status": "Success",
            "filename": file.filename,
            "chunks_saved_to_db": saved_count
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error processing document: {e}")

@app.post("/ask-question")
async def ask_question(question: str):
    """Uses MongoDB Atlas Vector Search to find context, then asks Gemini for an answer."""
    try:
        # 1. Embed the user's question
        question_vector = get_embedding(question)
        if not question_vector:
            raise HTTPException(status_code=500, detail="Failed to understand the question.")

        # 2. Cloud Vector Search Pipeline (The Professional Way)
        pipeline = [
            {
                "$vectorSearch": {
                    "index": "vector_index",      # The exact name of the index you created in Atlas
                    "path": "embedding",          # The database field we are searching
                    "queryVector": question_vector, # The mathematical vector of our question
                    "numCandidates": 100,         # How many documents to look at
                    "limit": 3                    # Return only the top 3 best matches
                }
            },
            {
                "$project": {
                    "_id": 0, 
                    "text": 1, 
                    "score": {"$meta": "vectorSearchScore"}
                }
            }
        ]

        # 3. Execute the search on the cloud database
        search_results = list(collection.aggregate(pipeline))
        
        if not search_results:
            return {"error": "No matching context found. Is your database empty?"}

        # 4. Combine the top 3 results into our context string
        context_text = "\n\n".join([doc["text"] for doc in search_results])

        # 5. Send context and question to Gemini Flash
        model = genai.GenerativeModel('gemini-2.5-flash')
        prompt = f"""
        You are a helpful assistant. Answer the user's question using ONLY the context provided below. 
        If the answer is not in the context, say "I cannot find the answer in the provided document."
        
        Context:
        {context_text}
        
        Question: {question}
        """
        
        response = model.generate_content(prompt)

        return {
            "question": question,
            "answer": response.text
        }

    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error during AI Chat: {e}")