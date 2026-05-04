const express = require('express');
const auth = require('../middleware/auth');
const Note = require('../models/Note');

const router = express.Router();

router.use(auth);

// Basic stopwords list
const STOPWORDS = new Set([
  'a','an','and','are','as','at','be','but','by','for','if','in','into','is','it','no','not','of','on','or','such','that','the','their','then','there','these','they','this','to','was','will','with','you','your','i','we','our','from','up','down','out','over','under'
]);

const sentenceSplit = (text) => (text || '')
  .replace(/\s+/g, ' ')
  .split(/(?<=[.!?])\s+|\n+/)
  .map(s => s.trim())
  .filter(Boolean);

const tokenize = (text) => (text || '')
  .toLowerCase()
  .replace(/[^a-z0-9\s]/g, ' ')
  .split(/\s+/)
  .filter(w => w && !STOPWORDS.has(w));

// Summarizer: score sentences by word frequency
function summarize(text, maxSentences = 5) {
  const sentences = sentenceSplit(text);
  if (sentences.length <= maxSentences) return sentences;

  const words = tokenize(text);
  const freq = new Map();
  for (const w of words) freq.set(w, (freq.get(w) || 0) + 1);

  const scores = sentences.map((s, idx) => {
    const sWords = tokenize(s);
    const score = sWords.reduce((acc, w) => acc + (freq.get(w) || 0), 0) / (sWords.length || 1);
    return { idx, score, s };
  });

  scores.sort((a, b) => b.score - a.score);
  const top = scores.slice(0, maxSentences).sort((a, b) => a.idx - b.idx).map(x => x.s);
  return top;
}

// Build TF-IDF vectors for an array of docs (string)
function buildTfIdf(docs) {
  const tokenDocs = docs.map(d => tokenize(d));
  const df = new Map();
  tokenDocs.forEach(tokens => {
    const seen = new Set(tokens);
    for (const t of seen) df.set(t, (df.get(t) || 0) + 1);
  });
  const N = docs.length || 1;
  const idf = new Map();
  for (const [t, dfi] of df) idf.set(t, Math.log((N + 1) / (dfi + 1)) + 1);

  const vectors = tokenDocs.map(tokens => {
    const tf = new Map();
    tokens.forEach(t => tf.set(t, (tf.get(t) || 0) + 1));
    const vec = new Map();
    for (const [t, tfi] of tf) vec.set(t, (tfi / tokens.length) * (idf.get(t) || 0));
    return vec;
  });
  return { idf, vectors };
}

function vectorizeQuery(q, idf) {
  const tokens = tokenize(q);
  if (tokens.length === 0) return new Map();
  const tf = new Map();
  tokens.forEach(t => tf.set(t, (tf.get(t) || 0) + 1));
  const vec = new Map();
  for (const [t, tfi] of tf) {
    const idfVal = idf.get(t) || 0;
    vec.set(t, (tfi / tokens.length) * idfVal);
  }
  return vec;
}

function cosineSim(a, b) {
  let dot = 0, a2 = 0, b2 = 0;
  for (const [t, v] of a) {
    a2 += v * v;
    if (b.has(t)) dot += v * b.get(t);
  }
  for (const [, v] of b) b2 += v * v;
  if (a2 === 0 || b2 === 0) return 0;
  return dot / (Math.sqrt(a2) * Math.sqrt(b2));
}

// POST /api/ai/summarize { text, maxSentences }
router.post('/summarize', async (req, res) => {
  try {
    const { text, maxSentences = 5 } = req.body || {};
    if (!text || typeof text !== 'string') {
      return res.status(400).json({ message: 'text is required' });
    }
    const bullets = summarize(text, Math.max(1, Math.min(10, Number(maxSentences) || 5)));
    res.json({ bullets });
  } catch (err) {
    console.error('Summarize error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

// GET /api/ai/suggestions/:id?limit=5
router.get('/suggestions/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { limit = 5 } = req.query;
    const note = await Note.findOne({ _id: id, user: req.user._id });
    if (!note) return res.status(404).json({ message: 'Note not found' });

    const others = await Note.find({ user: req.user._id, _id: { $ne: id }, archived: { $ne: true } })
      .select('title content tags category updatedAt');

    const docs = others.map(n => `${n.title}\n${n.tags?.join(' ') || ''}\n${n.content || ''}`);
    const { idf, vectors } = buildTfIdf(docs);
    const queryText = `${note.title}\n${note.tags?.join(' ') || ''}\n${note.content || ''}`;
    const q = vectorizeQuery(queryText, idf);

    const scored = others.map((n, i) => ({ note: n, score: cosineSim(q, vectors[i]) }))
      .filter(x => x.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, Math.max(1, Math.min(20, Number(limit) || 5)));

    res.json({ suggestions: scored.map(x => ({ ...x.note.toObject(), _score: x.score })) });
  } catch (err) {
    console.error('Suggestions error:', err);
    if (err.kind === 'ObjectId') return res.status(404).json({ message: 'Note not found' });
    res.status(500).json({ message: 'Server error' });
  }
});

// GET /api/ai/search?q=&limit=20&archived=false
router.get('/search', async (req, res) => {
  try {
    const { q, limit = 20, archived = 'false' } = req.query;
    if (!q || typeof q !== 'string') return res.status(400).json({ message: 'q is required' });

    const query = { user: req.user._id, archived: archived === 'true' ? true : { $ne: true } };
    const notes = await Note.find(query).select('title content tags category updatedAt');
    if (notes.length === 0) return res.json({ results: [] });

    const docs = notes.map(n => `${n.title}\n${n.tags?.join(' ') || ''}\n${n.content || ''}`);
    const { idf, vectors } = buildTfIdf(docs);
    const qv = vectorizeQuery(q, idf);
    const scored = notes.map((n, i) => ({ note: n, score: cosineSim(qv, vectors[i]) }))
      .filter(x => x.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, Math.max(1, Math.min(50, Number(limit) || 20)));

    res.json({ results: scored.map(x => ({ ...x.note.toObject(), _score: x.score })) });
  } catch (err) {
    console.error('Semantic search error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
