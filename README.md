# Local AI Chatbot - Moroccan Law (FR/AR)

A fully local RAG chatbot that answers Moroccan legal questions using PDF documents and Ollama (Mistral).

## Features

- Local RAG pipeline with PDF chunking and retrieval
- Ollama Mistral integration (no cloud APIs)
- Bilingual FR/AR responses with structured legal analysis
- ChatGPT-style UI with conversation memory and typing indicator

## Project Structure

- backend
- frontend

## Requirements

- Node.js 18+
- Ollama installed and running locally
- Mistral model available in Ollama

## Setup

1. Copy your PDF files into:
   - backend/data/pdfs

2. Install dependencies:
    - Backend: from backend
       - npm install
    - Frontend: from frontend
       - npm install

3. Start Ollama (example):
   - ollama run mistral

4. Start the backend:
   - npm run dev

5. Start the frontend:
   - npm run dev

The frontend runs on http://localhost:5173 and the backend on http://localhost:3001.

## Screenshots

- Add your UI screenshots here.

## Notes

- The RAG pipeline loads PDFs at server start and keeps chunks in memory.
- If you add or change PDFs, restart the backend.
- Update backend/.env if you change ports or the Ollama URL.
