const fs = require('fs');
const path = require('path');
const pdfParse = require('pdf-parse');

function splitText(text, minWords = 300, maxWords = 500) {
  const words = text
    .replace(/\s+/g, ' ')
    .trim()
    .split(' ')
    .filter(Boolean);

  if (!words.length) return [];

  const chunkSize = Math.max(minWords, Math.min(maxWords, 400));
  const chunks = [];

  for (let i = 0; i < words.length; i += chunkSize) {
    const slice = words.slice(i, i + chunkSize);
    if (slice.length) {
      chunks.push(slice.join(' '));
    }
  }

  return chunks;
}

async function loadPdfChunks(pdfDir) {
  if (!fs.existsSync(pdfDir)) {
    return [];
  }

  const files = fs.readdirSync(pdfDir).filter((file) => file.toLowerCase().endsWith('.pdf'));
  const chunks = [];

  for (const file of files) {
    const filePath = path.join(pdfDir, file);
    const dataBuffer = fs.readFileSync(filePath);
    const data = await pdfParse(dataBuffer);
    const text = (data?.text || '')
      .replace(/\s+/g, ' ')
      .trim();

    if (!text || text.length < 200) {
      continue;
    }

    const splitChunks = splitText(text, 300, 500);

    splitChunks.forEach((chunkText, index) => {
      if (chunkText.length < 200) return;
      chunks.push({
        id: `${file}-${index}`,
        source: file,
        text: chunkText,
        textLower: chunkText.toLowerCase()
      });
    });
  }

  return chunks;
}

module.exports = {
  loadPdfChunks,
  splitText
};
