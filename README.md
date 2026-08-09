# DocuChat AI — Docker & AWS EC2 Deployment

> A RAG-based document Q&A application built with FastAPI and React, containerized with Docker, and deployed on AWS EC2.

This README documents the application exactly as implemented in this repository.

---

## Tech Stack

- **Backend:** Python, FastAPI
- **Frontend:** React, JavaScript, Nginx
- **Database:** MongoDB Atlas
- **AI:** Google Gemini, RAG, Vector Embeddings
- **DevOps:** Docker, Docker Compose, Linux
- **Cloud:** AWS EC2

---

## Actual Project Behavior

- Backend entry point is `backend/main.py`.
- Backend uses MongoDB Atlas + Atlas Vector Search + Gemini.
- Routes:
  - `POST /upload-document` — PDF upload and processing
  - `POST /ask-question` — Ask questions about the document
- No `/history` and no `/reset` endpoints.
- Frontend is JavaScript (`frontend/src/App.jsx`), not TypeScript.
- Chat history is browser state only and is not persisted in the backend.

---

## Dockerized Setup

The following Docker configuration was added to the project:

- `backend/requirements.txt`
- `backend/Dockerfile`
- `backend/.dockerignore`
- `frontend/Dockerfile`
- `frontend/nginx.conf`
- `frontend/.dockerignore`
- `docker-compose.yml`

### Docker Architecture

\`\`\`text
                    Docker Compose
                         |
              +----------+----------+
              |                     |
              v                     v
       Backend Container     Frontend Container
              |                     |
              v                     v
       FastAPI + Uvicorn       React + Nginx
              |
              v
        MongoDB Atlas
              |
              v
        Google Gemini
\`\`\`

---

## Environment Variables

Create the following file: `backend/.env`

\`\`\`
MONGO_URI=mongodb+srv://<user>:<password>@<cluster-url>/<dbname>?retryWrites=true&w=majority
GEMINI_API_KEY=your_actual_gemini_key
\`\`\`

**Important:** Never commit the actual `.env` file or API keys to GitHub.

---

## Frontend API Configuration

The frontend uses relative API paths:

\`\`\`
/upload-document
/ask-question?question=...
\`\`\`

This allows the same frontend build to work behind Nginx on both local Docker and AWS EC2.

---

## RAG Workflow

\`\`\`text
PDF Document
     |
     v
Extract Text
     |
     v
Split Text Into Chunks
     |
     v
Generate Embeddings
     |
     v
Store in MongoDB Atlas
     |
     v
User Asks Question
     |
     v
Generate Question Embedding
     |
     v
MongoDB Atlas Vector Search
     |
     v
Retrieve Relevant Chunks
     |
     v
Send Context + Question to Gemini
     |
     v
Generate Answer
\`\`\`

---

## MongoDB Atlas Vector Search

The application uses MongoDB Atlas Vector Search for semantic document retrieval.

The vector search index is configured as:

\`\`\`json
{
  "fields": [
    {
      "type": "vector",
      "path": "embedding",
      "numDimensions": 3072,
      "similarity": "cosine"
    }
  ]
}
\`\`\`

**Vector Search Configuration**

| Setting | Value |
|---|---|
| Index Name | `vector_index` |
| Database | `docuChat` |
| Collection | `documents` |
| Vector Field | `embedding` |
| Dimensions | `3072` |
| Similarity | `cosine` |

---

## Local Development

### Run with Docker Compose

From the project root:

\`\`\`bash
docker compose build
\`\`\`

Start the application:

\`\`\`bash
docker compose up
\`\`\`

Or run in the background:

\`\`\`bash
docker compose up -d
\`\`\`

Open: `http://localhost`

### Check Containers

\`\`\`bash
docker compose ps
\`\`\`

### View Backend Logs

\`\`\`bash
docker compose logs -f backend
\`\`\`

### Stop the Application

\`\`\`bash
docker compose down
\`\`\`

---

## AWS EC2 Deployment

The application is deployed on an Ubuntu-based AWS EC2 instance using Docker and Docker Compose.

### EC2 Security Group

| Port | Protocol | Source | Purpose |
|---|---|---|---|
| 22 | TCP | My IP | SSH |
| 80 | TCP | 0.0.0.0/0 | HTTP |

SSH access should be restricted to your own IP where possible.

### Deployment Process

1. Launch an Ubuntu EC2 instance.
2. Configure the Security Group.
3. Install Docker Engine and Docker Compose.
4. Clone the repository.
5. Create `backend/.env` with the required credentials.
6. Build and start the containers.

\`\`\`bash
git clone https://github.com/kbsubramanyasharma/docuchat-ai.git
cd docuchat-ai
docker compose build
docker compose up -d
\`\`\`

### Verify Deployment

Check containers:

\`\`\`bash
docker compose ps
\`\`\`

Check backend logs:

\`\`\`bash
docker compose logs backend --tail=50
\`\`\`

Test Nginx:

\`\`\`bash
curl -I http://localhost
\`\`\`

Then open: `http://<EC2-PUBLIC-IP>`

### Deployment Architecture

\`\`\`text
                         Internet
                            |
                            v
                     AWS EC2 Instance
                            |
                     Docker Compose
                            |
                +-----------+-----------+
                |                       |
                v                       v
          React + Nginx             FastAPI
           Frontend                 Backend
                                      |
                         +------------+------------+
                         |                         |
                         v                         v
                  MongoDB Atlas              Google Gemini
                         |
                         v
                  Vector Search
\`\`\`

---

## API Endpoints

### Upload Document

\`\`\`
POST /upload-document
\`\`\`

Accepts PDF files and:

1. Extracts text from the PDF.
2. Splits the text into chunks.
3. Generates embeddings.
4. Stores the chunks and embeddings in MongoDB Atlas.

### Ask Question

\`\`\`
POST /ask-question?question=<question>
\`\`\`

The backend:

1. Generates an embedding for the question.
2. Performs MongoDB Atlas Vector Search.
3. Retrieves relevant document chunks.
4. Sends the context and question to Gemini.
5. Returns the generated answer.

---

## Useful Docker Commands

| Action | Command |
|---|---|
| Check containers | `docker compose ps` |
| Rebuild and start | `docker compose up -d --build` |
| View backend logs | `docker compose logs backend --tail=50` |
| Follow backend logs | `docker compose logs -f backend` |
| View frontend logs | `docker compose logs frontend --tail=50` |
| Stop containers | `docker compose down` |
| Execute a command inside backend | `docker compose exec backend <command>` |

---

## Project Structure

\`\`\`
docuchat-ai/
│
├── backend/
│   ├── main.py
│   ├── requirements.txt
│   ├── Dockerfile
│   ├── .dockerignore
│   └── .env
│
├── frontend/
│   ├── src/
│   │   ├── App.jsx
│   │   ├── App.css
│   │   └── index.css
│   ├── Dockerfile
│   ├── nginx.conf
│   └── .dockerignore
│
├── docker-compose.yml
├── README.md
└── DEPLOYMENT.md
\`\`\`

`.env` should exist locally or on the EC2 server but should never be committed to GitHub.

---

## Current Deployment Workflow

The current deployment process is manual:

\`\`\`text
Local Development
       |
       v
Git Commit
       |
       v
Git Push
       |
       v
GitHub
       |
       v
SSH into EC2
       |
       v
git pull
       |
       v
docker compose up -d --build
       |
       v
Updated Application
\`\`\`

### Updating the EC2 Deployment

After pushing changes to GitHub:

\`\`\`bash
cd /home/ubuntu/docuchat-ai
git pull origin main
docker compose up -d --build
\`\`\`

Verify:

\`\`\`bash
docker compose ps
\`\`\`

---

## DevOps Implementation Status

**Completed**
- [x] Linux server setup
- [x] AWS EC2 setup
- [x] EC2 Security Group configuration
- [x] Docker installation
- [x] Dockerized FastAPI backend
- [x] Dockerized React frontend
- [x] Docker Compose configuration
- [x] Nginx configuration
- [x] MongoDB Atlas connection
- [x] MongoDB Atlas Vector Search
- [x] Git/GitHub-based deployment
- [x] Application deployment on AWS EC2
- [x] Container troubleshooting

**In Progress**
- [ ] GitHub Actions CI/CD
- [ ] Automated build and test
- [ ] Automated deployment to EC2
- [ ] HTTPS and custom domain
- [ ] Application monitoring

---

## Future Improvements

- GitHub Actions CI/CD
- Automated Docker image builds
- Automated deployment to EC2
- HTTPS with a custom domain
- Infrastructure as Code using Terraform
- Application monitoring and logging
- Persistent chat history
- Improved authentication and authorization
- Improved document management

---

## Deployment Documentation

Detailed EC2 deployment instructions are available in [`DEPLOYMENT.md`](./DEPLOYMENT.md).

---

## Author

**Subrahmanya Sharma K B**
MCA Graduate | Cloud & DevOps Engineering | Python Backend
Bengaluru, India

- GitHub: [https://github.com/kbsubramanyasharma](https://github.com/kbsubramanyasharma)
- Project Repository: [https://github.com/kbsubramanyasharma/docuchat-ai](https://github.com/kbsubramanyasharma/docuchat-ai)
