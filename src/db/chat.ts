import { eq, sql } from 'drizzle-orm';
import { db } from './index.ts';
import { chatMessages, chatSessions } from './schema.ts';

export async function logChatExchange(params: {
  sessionKey: string;
  userMessage: string;
  botMessage: string;
  intent: string;
}) {
  try {
    const [session] = await db
      .insert(chatSessions)
      .values({
        sessionKey: params.sessionKey,
        userMessageCount: 1,
        lastIntent: params.intent,
      })
      .onConflictDoUpdate({
        target: chatSessions.sessionKey,
        set: {
          userMessageCount: sql`${chatSessions.userMessageCount} + 1`,
          lastIntent: params.intent,
          updatedAt: new Date(),
        },
      })
      .returning();

    await db.insert(chatMessages).values([
      {
        sessionId: session.id,
        sender: 'user',
        content: params.userMessage,
        intent: params.intent,
      },
      {
        sessionId: session.id,
        sender: 'bot',
        content: params.botMessage,
        intent: params.intent,
      },
    ]);

    return session;
  } catch (error) {
    console.error('Failed to log chat exchange:', error);
    throw new Error('Could not save chat history right now.', { cause: error });
  }
}

export async function markChatSessionEnquirySubmitted(sessionKey: string) {
  try {
    await db
      .update(chatSessions)
      .set({
        enquirySubmitted: true,
        updatedAt: new Date(),
      })
      .where(eq(chatSessions.sessionKey, sessionKey));
  } catch (error) {
    console.error('Failed to update chat session enquiry status:', error);
  }
}
