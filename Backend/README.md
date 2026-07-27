# Perplexity RAG Backend

## Overview

This backend adds a production-ready RAG flow for PDF ingestion and grounded Q&A using MongoDB, Pinecone, and an LLM provider.

## Features

- Upload PDF documents via multipart form
- Extract and chunk PDF text
- Generate embeddings and store vectors in Pinecone
- Persist document metadata in MongoDB
- Ask grounded questions against a specific uploaded document
- Delete uploaded documents and their vectors

## Environment Variables

Create a .env file in the Backend folder with values similar to:

```env
PORT=3000
MONGODB_URI=mongodb://127.0.0.1:27017/perplexity
JWT_SECRET=replace-with-a-secret
FRONTEND_URL=http://localhost:5173

GOOGLE_API_KEY=your-google-api-key
GEMINI_MODEL=gemini-1.5-flash
GEMINI_EMBEDDING_MODEL=models/text-embedding-004

PINECONE_API_KEY=your-pinecone-api-key
PINECONE_ENVIRONMENT=your-pinecone-env
PINECONE_INDEX=perplexity-rag
```

## Install

```bash
npm install
```

## Run

```bash
npm run dev
```

## API Examples

### Upload PDF

```bash
curl -X POST http://localhost:3000/api/pdf/upload \
  -H "Authorization: Bearer <token>" \
  -F "pdf=@/path/to/file.pdf"
```

### Ask a question about a document

```bash
curl -X POST http://localhost:3000/api/chat/ask \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <token>" \
  -d '{"documentId":"<document-id>","question":"Explain the key points"}'
```
