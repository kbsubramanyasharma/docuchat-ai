# DocuChat AI — Docker & AWS EC2 Deployment

> A RAG-based document Q&A application built with FastAPI and React, containerized with Docker, and deployed on AWS EC2.

This README documents the application exactly as implemented in this repository.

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

```text
Docker Compose
      |
      +-------------------+
      |                   |
      v                   v
Backend Container    Frontend Container
      |                   |
      v                   v
FastAPI + Uvicorn    React + Nginx
      |
      v
MongoDB Atlas
      |
      v
Google Gemini
