const STOPWORDS = new Set([
  'the', 'and', 'for', 'with', 'that', 'this', 'from', 'dans', 'avec', 'pour',
  'les', 'des', 'une', 'sur', 'que', 'qui', 'est', 'sont', 'ال', 'في', 'على'
]);

function normalize(text) {
  return (text || '')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]+/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function tokenize(text) {
  return normalize(text)
    .split(' ')
    .filter((token) => token.length > 2 && !STOPWORDS.has(token));
}

function countOccurrences(haystack, needle) {
  let count = 0;
  let index = haystack.indexOf(needle);
  while (index !== -1) {
    count += 1;
    index = haystack.indexOf(needle, index + needle.length);
  }
  return count;
}

function searchChunks(chunks, query) {
  if (!query) return [];
  const terms = tokenize(query);
  if (!terms.length) return [];

  const scored = chunks
    .map((chunk) => {
      const textLower = chunk.textLower || chunk.text.toLowerCase();
      const score = terms.reduce((total, term) => total + countOccurrences(textLower, term), 0);
      return { chunk, score };
    })
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 5)
    .map((item) => item.chunk);

  return scored;
}

function detectLanguage(text) {
  return /[\u0600-\u06FF]/.test(text) ? 'ar' : 'fr';
}

function buildPrompt({ message, context, history }) {
  const historyText = history
    .map((turn) => `${turn.role === 'user' ? 'User' : 'Assistant'}: ${turn.content}`)
    .join('\n');

  return `You are a Moroccan legal expert.

IMPORTANT RULES:
- Do NOT invent laws or article numbers.
- If legal context is found, use it first.
- If context is weak or missing, use general legal reasoning without fabricating citations.
- Do not guess institutions or foreign references.

Legal context:
${context || 'No legal context found.'}

Conversation history (do not add new facts):
${historyText || 'No prior history.'}

User question:
${message}

Answer structure (use the user's language only):
1. Analyse de la situation
2. Lois applicables (only if you are confident)
3. Droits et obligations
4. Solution recommandee
5. Exemple concret
`;
}

function buildNoContextResponse(message) {
  const language = detectLanguage(message || '');
  if (language === 'ar') {
    return [
      '1. تحليل الحالة: سأقدم توجيها عمليا عاما دون الاستناد إلى نص محدد.',
      '2. القوانين المطبقة: غير محددة لغياب سياق قانوني صريح.',
      '3. الحقوق والواجبات: سأذكر حقوقا وواجبات عامة دون نسبها لمواد.',
      '4. الحل الموصى به: خطوات عملية لتقليل المخاطر وحماية الحقوق.',
      '5. مثال واقعي: مثال تقريبي يساعد على الفهم.'
    ].join('\n');
  }

  return [
    '1. Analyse de la situation: je fournis une orientation generale sans citer de texte precis.',
    '2. Lois applicables: non specifiees faute de contexte legal explicite.',
    '3. Droits et obligations: droits et obligations generaux sans mention d articles.',
    '4. Solution recommandee: etapes pratiques pour proteger vos droits.',
    '5. Exemple concret: exemple indicatif pour clarifier.'
  ].join('\n');
}

module.exports = {
  searchChunks,
  buildPrompt,
  buildNoContextResponse,
  detectLanguage
};
