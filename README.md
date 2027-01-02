# CortexAI
# Cortex AI — Multi-Agent Platform (implementation through transcript 6:51:07)

This workspace follows the uploaded tutorial up to its last available transcript line. It provides a clean, runnable foundation for the architecture shown there.

## Stack
- Frontend: React + Vite + Tailwind CSS + Redux Toolkit + Firebase client auth
- Backend: Node.js + Express microservices
- Auth persistence: MongoDB + Redis session store
- Services: API Gateway, Auth, Chat, Agent
- Agent workflow: LangGraph + Google Gemini integration scaffold

## Prerequisites
- Node.js 20+
- npm 
- Docker Desktop (for Redis)
- MongoDB Atlas URI (or local MongoDB)
- Firebase project with Google sign-in enabled
- Firebase Admin service account credentials
- Gemini API key

## Setup
1. Copy `backend/services/auth/.env.example` to `.env` and fill the values.
2. Copy `backend/services/chat/.env.example` to `.env`.
3. Copy `backend/services/agent/.env.example` to `.env`.
4. Copy `backend/gateway/.env.example` to `.env`.
5. Copy `frontend/.env.example` to `.env`.
6. Start Redis: `docker compose up -d redis`
7. In separate terminals:
   - `cd backend/services/auth && npm install && npm run dev`
   - `cd backend/services/chat && npm install && npm run dev`
   - `cd backend/services/agent && npm install && npm run dev`
   - `cd backend/gateway && npm install && npm run dev`
   - `cd frontend && npm install && npm run dev`

Ports: gateway 8000, auth 8001, chat 8002, agent 8003, frontend 5173.

## Important
- Do not commit `.env` files or Firebase service-account JSON.
- The transcript describes additional agents (PDF/PPT/image/search), Razorpay billing, S3, Docker deployment and AWS. Those portions are not in the provided transcript segment; do not represent them as implemented.
- Google login cannot complete until Firebase client config and Firebase Admin credentials are supplied.
xsxsx

