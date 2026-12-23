import { relations } from 'drizzle-orm';
import {
  boolean,
  index,
  integer,
  pgTable,
  serial,
  text,
  timestamp,
} from 'drizzle-orm/pg-core';

export const users = pgTable(
  'users',
  {
    id: serial('id').primaryKey(),
    uid: text('uid').notNull().unique(),
    email: text('email').notNull(),
    displayName: text('display_name'),
    role: text('role').notNull().default('viewer'),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  (table) => [
    index('users_email_idx').on(table.email),
    index('users_role_idx').on(table.role),
  ],
);

export const enquiries = pgTable(
  'enquiries',
  {
    id: serial('id').primaryKey(),
    referenceCode: text('reference_code').notNull().unique(),
    fullName: text('full_name').notNull(),
    email: text('email').notNull(),
    phone: text('phone').notNull(),
    userType: text('user_type').notNull().default('Customer'),
    interest: text('interest').notNull(),
    subject: text('subject'),
    message: text('message').notNull(),
    source: text('source').notNull().default('Website'),
    status: text('status').notNull().default('New'),
    notes: text('notes'),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  (table) => [
    index('enquiries_status_idx').on(table.status),
    index('enquiries_user_type_idx').on(table.userType),
    index('enquiries_source_idx').on(table.source),
    index('enquiries_email_idx').on(table.email),
    index('enquiries_created_at_idx').on(table.createdAt),
  ],
);

export const chatSessions = pgTable(
  'chat_sessions',
  {
    id: serial('id').primaryKey(),
    sessionKey: text('session_key').notNull().unique(),
    userMessageCount: integer('user_message_count').notNull().default(0),
    lastIntent: text('last_intent'),
    enquirySubmitted: boolean('enquiry_submitted').notNull().default(false),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  (table) => [index('chat_sessions_updated_at_idx').on(table.updatedAt)],
);

export const chatMessages = pgTable(
  'chat_messages',
  {
    id: serial('id').primaryKey(),
    sessionId: integer('session_id')
      .references(() => chatSessions.id, { onDelete: 'cascade' })
      .notNull(),
    sender: text('sender').notNull(),
    content: text('content').notNull(),
    intent: text('intent'),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => [index('chat_messages_session_id_idx').on(table.sessionId)],
);

export const chatSessionsRelations = relations(chatSessions, ({ many }) => ({
  messages: many(chatMessages),
}));

export const chatMessagesRelations = relations(chatMessages, ({ one }) => ({
  session: one(chatSessions, {
    fields: [chatMessages.sessionId],
    references: [chatSessions.id],
  }),
}));

export type UserRecord = typeof users.$inferSelect;
export type EnquiryRecord = typeof enquiries.$inferSelect;
export type NewEnquiryRecord = typeof enquiries.$inferInsert;
export type ChatSessionRecord = typeof chatSessions.$inferSelect;
export type ChatMessageRecord = typeof chatMessages.$inferSelect;
