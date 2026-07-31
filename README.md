# DocuChat AI -> Docker -> AWS EC2 (Free Tier): Corrected Guide

This README now documents the app exactly as implemented in this repository.

## Actual project behavior

- Backend is only `backend/main.py`.
- Backend uses MongoDB Atlas + Atlas Vector Search + Gemini.
- Routes:
  - `POST /upload-document` (PDF only)
  - `POST /ask-question`
- No `/history` and no `/reset`.
- Frontend is JavaScript (`frontend/src/App.jsx`), not TypeScript.
- Chat history is browser state only (not persisted in backend).

## Dockerized setup added in this repo

- `backend/requirements.txt`
- `backend/Dockerfile`
- `backend/.dockerignore`
- `frontend/Dockerfile`
- `frontend/nginx.conf`
- `frontend/.dockerignore`
- `docker-compose.yml`

## Required env file

Create `backend/.env`:

```env
MONGO_URI=mongodb+srv://<user>:<password>@<cluster-url>/<dbname>?retryWrites=true&w=majority
GEMINI_API_KEY=your_actual_gemini_key
```

## Frontend API URL fix (already applied)

`frontend/src/App.jsx` now uses relative API paths:

- `/upload-document`
- `/ask-question?...`

This is required so the same build works behind Nginx on localhost and EC2.

## Local run (Docker Compose)

```bash
docker compose build
docker compose up
```

Open `http://localhost`.

Useful logs:

```bash
docker compose logs -f backend
```

Stop:

```bash
docker compose down
```

## EC2 deployment summary

1. Launch Ubuntu EC2 with inbound rules:
   - SSH 22 from My IP
   - HTTP 80 from `0.0.0.0/0`
2. Install Docker Engine + Docker Compose plugin.
3. Clone repo on instance.
4. Create `backend/.env` on instance with real values.
5. Run:

```bash
docker compose build
docker compose up -d
```

Then open: `http://<EC2-PUBLIC-IP>`.
