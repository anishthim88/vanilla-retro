const express = require('express');
const Groq = require('groq-sdk');

function buildPrompt(cards) {
  const group = (col) =>
    cards
      .filter((c) => c.column === col)
      .map((c) => `- "${c.content}"`)
      .join('\n') || '(none)';

  const actionCards = cards.filter((c) => c.column === 'action');
  const actionLines =
    actionCards
      .map((c) => `- "${c.content}"${c.owner ? ` (owner: ${c.owner})` : ''}`)
      .join('\n') || '(none)';

  return `You are a skilled agile coach summarising a team retrospective.

Here are the cards from this sprint's retro:

MAD (frustrations):
${group('mad')}

SAD (disappointments):
${group('sad')}

GLAD (what went well):
${group('glad')}

ACTION ITEMS already identified:
${actionLines}

Please provide:
1. THEMES: Identify 3-5 recurring themes from the Mad and Sad cards. Give each theme a short name and one sentence explaining it.
2. WHAT'S WORKING: A brief note on the positive signals from Glad.
3. SUMMARY: A 3-4 sentence paragraph a team can paste into their sprint notes.

Be specific and grounded in the actual cards. Do not invent issues not mentioned.`;
}

function createAnalyseRouter(db, io) {
  if (!process.env.GROQ_API_KEY) throw new Error('GROQ_API_KEY is not set');
  const client = new Groq({ apiKey: process.env.GROQ_API_KEY });
  const inFlight = new Set();
  const router = express.Router();

  router.post('/sessions/:id/analyse', async (req, res) => {
    const session = db.getSession(req.params.id);
    if (!session) return res.status(404).json({ error: 'Session not found' });

    const sessionId = req.params.id;
    if (inFlight.has(sessionId)) return res.status(409).json({ error: 'Analysis already in progress' });

    inFlight.add(sessionId);
    const cards = db.getCards(sessionId);

    res.json({ ok: true });

    try {
      const stream = await client.chat.completions.create({
        model: 'llama-3.3-70b-versatile',
        messages: [{ role: 'user', content: buildPrompt(cards) }],
        stream: true,
        max_tokens: 1024,
      });

      for await (const chunk of stream) {
        const text = chunk.choices[0]?.delta?.content || '';
        if (text) io.to(sessionId).emit('analysis_token', { text });
      }

      io.to(sessionId).emit('analysis_done');
    } catch (err) {
      console.error('[analyse] Groq streaming error:', err);
      io.to(sessionId).emit('analysis_error', { message: 'Analysis failed. Please try again.' });
    } finally {
      inFlight.delete(sessionId);
    }
  });

  return router;
}

module.exports = createAnalyseRouter;
