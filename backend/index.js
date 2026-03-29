const express = require('express');
const cors = require('cors');
const path = require('path');
const axios = require('axios');
const dotenv = require('dotenv');
const { loadPdfChunks } = require('./pdfLoader');
const { searchChunks, buildPrompt, buildNoContextResponse } = require('./rag');

dotenv.config();

const PORT = process.env.PORT || 3001;
const PDF_DIR = process.env.PDF_DIR || path.join(__dirname, 'data', 'pdfs');
const OLLAMA_URL = process.env.OLLAMA_URL || 'http://localhost:11434/api/generate';
const OLLAMA_MODEL = process.env.OLLAMA_MODEL || 'mistral';
const OLLAMA_TEMPERATURE = parseFloat(process.env.OLLAMA_TEMPERATURE || '0.2');
const OLLAMA_TOP_P = parseFloat(process.env.OLLAMA_TOP_P || '0.9');
const OLLAMA_NUM_CTX = parseInt(process.env.OLLAMA_NUM_CTX || '4096', 10);
const MAX_CONTEXT_CHARS = parseInt(process.env.MAX_CONTEXT_CHARS || '12000', 10);

const app = express();
app.use(cors());
app.use(express.json({ limit: '2mb' }));

let chunkStore = [];

app.post('/chat', async (req, res) => {
  const { message, history } = req.body || {};
  if (!message || typeof message !== 'string') {
    return res.status(400).json({ error: 'Message is required.' });
  }

  const relevantChunks = searchChunks(chunkStore, message);
  const hasContext = relevantChunks.length > 0;
  const contextText = hasContext
    ? relevantChunks
        .map((chunk) => `Source: ${chunk.source}\n${chunk.text}`)
        .join('\n\n')
        .slice(0, MAX_CONTEXT_CHARS)
    : buildNoContextResponse(message);

  const prompt = buildPrompt({
    message,
    context: contextText,
    history: Array.isArray(history) ? history : []
  });

  try {
    const response = await axios.post(OLLAMA_URL, {
      model: OLLAMA_MODEL,
      prompt,
      stream: false,
      options: {
        temperature: OLLAMA_TEMPERATURE,
        top_p: OLLAMA_TOP_P,
        num_ctx: OLLAMA_NUM_CTX
      }
    });

    const reply = response?.data?.response || '';
    return res.json({
      reply,
      sources: hasContext ? relevantChunks.map((chunk) => chunk.source) : []
    });
  } catch (error) {
    const details = error?.response?.data || error?.message || 'Unknown error';
    return res.status(500).json({ error: 'Failed to generate response.', details });
  }
});

async function startServer() {
  try {
    chunkStore = await loadPdfChunks(PDF_DIR);
    console.log(`Loaded ${chunkStore.length} chunks from PDFs.`);
  } catch (error) {
    console.error('Failed to load PDFs:', error);
  }

  app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
