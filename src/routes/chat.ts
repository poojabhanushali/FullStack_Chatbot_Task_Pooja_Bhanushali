import { Router } from 'express';
import { logChatExchange } from '../db/chat.ts';
import { matchChatbotReply } from '../services/chatbotEngine.ts';
import { chatMessageSchema } from '../validators/enquiry.ts';

const router = Router();

router.post('/message', async (req, res) => {
  const parsed = chatMessageSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({
      success: false,
      error: 'Please enter a valid message.',
      fieldErrors: parsed.error.flatten().fieldErrors,
    });
    return;
  }

  const { sessionKey, message } = parsed.data;
  const response = matchChatbotReply(message);

  // Persist conversation history in PostgreSQL without blocking the reply if logging encounters a transient error
  try {
    await logChatExchange({
      sessionKey,
      userMessage: message,
      botMessage: response.reply,
      intent: response.intent,
    });
  } catch (error) {
    console.error('Non-fatal chat persistence error:', error);
  }

  res.json({
    success: true,
    data: response,
  });
});

export default router;
