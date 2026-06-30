var express = require('express');
var router = express.Router();

const { runMockBookBrief } = require('../services/aiOrchestrator');
const { runOpenAIBookBrief } = require('../services/aiOrchestratorOpenAi');

router.post('/book-brief', async (req, res) => {
  try {
    const result = await runMockBookBrief(req.body || {});
    res.json(result);
  } catch (error) {
    console.error('AI mock route failed:', error.message);
    res.status(500).json({ error: 'Unable to build mock AI response' });
  }
});

router.post('/book-brief/openai', async (req, res) => {
  try {
    const result = await runOpenAIBookBrief(req.body || {});
    res.status(result.configured === false ? 400 : 200).json(result);
  } catch (error) {
    console.error('OpenAI route failed:', error);
    res.status(500).json({
      error: 'Unable to invoke the OpenAI route',
      details: error.message
    });
  }
});

module.exports = router;
