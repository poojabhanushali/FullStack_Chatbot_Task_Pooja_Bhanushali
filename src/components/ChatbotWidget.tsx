import { useEffect, useRef, useState, type FormEvent } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, MessageSquare, RotateCcw, Send, X } from 'lucide-react';
import { EnquiryForm } from './EnquiryForm.tsx';
import { ApiError, sendChatMessage } from '../services/api.ts';
import { INITIAL_QUICK_REPLIES } from '../services/chatbotEngine.ts';
import { CINEMATIC_EASE } from './motion/MotionPrimitives.tsx';
import type {
  EnquiryItem,
  EnquiryUserType,
  QuickReplyItem,
} from '../types/index.ts';

interface ChatMessageEntry {
  id: string;
  sender: 'user' | 'bot';
  text: string;
  timestamp: string;
  quickReplies?: QuickReplyItem[];
  suggestEnquiry?: boolean;
  defaultUserType?: EnquiryUserType;
  defaultInterest?: string;
}

interface ChatbotPanelProps {
  variant: 'floating' | 'page';
  onClose?: () => void;
}

const MAX_CHAT_LENGTH = 600;

function makeSessionKey(): string {
  const randomPart = Math.random().toString(36).slice(2, 10);
  return `dtv_${Date.now().toString(36)}_${randomPart}`;
}

function formatTime(): string {
  return new Date().toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  });
}

function createWelcomeMessage(): ChatMessageEntry {
  return {
    id: `welcome_${Date.now()}`,
    sender: 'bot',
    text: 'Welcome to the DroneTV Support Assistant. Choose a topic below or type a question about services, training workshops, registration, or contact details.',
    timestamp: formatTime(),
    quickReplies: INITIAL_QUICK_REPLIES,
  };
}

export function ChatbotPanel({ variant, onClose }: ChatbotPanelProps) {
  const [sessionKey, setSessionKey] = useState<string>(() => makeSessionKey());
  const [messages, setMessages] = useState<ChatMessageEntry[]>(() => [
    createWelcomeMessage(),
  ]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [showEnquiryForm, setShowEnquiryForm] = useState(false);
  const [enquiryDefaults, setEnquiryDefaults] = useState<{
    userType: EnquiryUserType;
    interest?: string;
  }>({ userType: 'Customer' });
  const endRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages, sending, showEnquiryForm]);

  const handleReset = () => {
    setSessionKey(makeSessionKey());
    setMessages([createWelcomeMessage()]);
    setInput('');
    setShowEnquiryForm(false);
    setEnquiryDefaults({ userType: 'Customer' });
  };

  const handleSend = async (rawText: string) => {
    const text = rawText.trim();
    if (!text || sending) return;

    const userMsg: ChatMessageEntry = {
      id: `u_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      sender: 'user',
      text,
      timestamp: formatTime(),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setSending(true);

    try {
      const reply = await sendChatMessage(sessionKey, text);
      const botMsg: ChatMessageEntry = {
        id: `b_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        sender: 'bot',
        text: reply.reply,
        timestamp: formatTime(),
        quickReplies: reply.quickReplies,
        suggestEnquiry: reply.suggestEnquiry,
        defaultUserType: reply.defaultUserType,
        defaultInterest: reply.defaultInterest,
      };
      setMessages((prev) => [...prev, botMsg]);

      if (reply.suggestEnquiry) {
        setEnquiryDefaults({
          userType: reply.defaultUserType ?? 'Customer',
          interest: reply.defaultInterest,
        });
      }
    } catch (err) {
      const messageText =
        err instanceof ApiError
          ? err.message
          : 'Unable to reach the support server right now. Please try again in a moment or use the Contact page form.';
      setMessages((prev) => [
        ...prev,
        {
          id: `err_${Date.now()}`,
          sender: 'bot',
          text: messageText,
          timestamp: formatTime(),
          quickReplies: INITIAL_QUICK_REPLIES.slice(0, 3),
        },
      ]);
    } finally {
      setSending(false);
    }
  };

  const handleFormSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    void handleSend(input);
  };

  const handleEnquirySuccess = (saved: EnquiryItem) => {
    setShowEnquiryForm(false);
    setMessages((prev) => [
      ...prev,
      {
        id: `conf_${Date.now()}`,
        sender: 'bot',
        text: `Thanks ${saved.fullName}. Your enquiry has been saved with reference ${saved.referenceCode}. Our coordinators will review it and follow up shortly.`,
        timestamp: formatTime(),
        quickReplies: [
          {
            id: 'services',
            label: 'What services does DroneTV provide?',
            prompt: 'What services does DroneTV provide?',
          },
          {
            id: 'contact',
            label: 'How can I contact DroneTV?',
            prompt: 'How can I contact DroneTV?',
          },
        ],
      },
    ]);
  };

  const openEnquiry = (userType?: EnquiryUserType, interest?: string) => {
    setEnquiryDefaults({
      userType: userType ?? 'Customer',
      interest,
    });
    setShowEnquiryForm(true);
  };

  const shellClass =
    variant === 'floating'
      ? 'flex h-[min(620px,calc(100dvh-6.25rem))] w-[min(420px,calc(100vw-2rem))] flex-col overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-[0_24px_80px_-16px_rgba(5,9,20,0.45)] dark:border-white/15 dark:bg-[#0B1120]'
      : 'flex h-[min(700px,calc(100dvh-10rem))] min-h-[480px] w-full flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_20px_60px_-24px_rgba(5,9,20,0.2)] dark:border-white/10 dark:bg-[#0B1120]';

  return (
    <section className={shellClass} aria-label="DroneTV Support Assistant">
      {/* Midnight-navy aviation console header */}
      <header className="relative flex items-center justify-between gap-3 border-b border-white/10 bg-[#050914] px-4 py-3.5 text-white">
        <span
          aria-hidden="true"
          className="absolute bottom-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-[#22D3EE]/70 to-transparent"
        />
        <div className="min-w-0">
          <h2 className="font-display text-sm font-semibold tracking-tight text-white truncate">
            DroneTV Support Assistant
          </h2>
          <p className="text-[11px] text-slate-400 truncate">
            Curated responses · Direct enquiry desk
          </p>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={() => openEnquiry()}
            className="rounded-md border border-[#22D3EE]/35 bg-[#22D3EE]/10 px-2.5 py-1.5 text-[11px] font-semibold text-[#22D3EE] transition-colors hover:bg-[#22D3EE] hover:text-[#050914] whitespace-nowrap"
          >
            Enquire
          </button>
          <button
            type="button"
            onClick={handleReset}
            title="Reset conversation"
            aria-label="Reset conversation"
            className="inline-flex h-8 w-8 items-center justify-center rounded-md text-slate-400 transition-colors hover:bg-white/10 hover:text-white"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
          </button>
          {onClose ? (
            <button
              type="button"
              onClick={onClose}
              title="Close assistant"
              aria-label="Close assistant"
              className="inline-flex h-8 w-8 items-center justify-center rounded-md text-slate-400 transition-colors hover:bg-white/10 hover:text-white"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          ) : null}
        </div>
      </header>

      {/* Conversation stream */}
      <div
        role="log"
        aria-live="polite"
        aria-label="Chat conversation history"
        className="flex-1 space-y-4 overflow-y-auto bg-slate-50/70 px-4 py-5 dark:bg-[#070C17]"
      >
        <AnimatePresence initial={false}>
          {messages.map((msg) => (
            <motion.div
              key={msg.id}
              initial={{ opacity: 0, y: 10, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.28, ease: CINEMATIC_EASE }}
              className={`flex flex-col ${
                msg.sender === 'user' ? 'items-end' : 'items-start'
              }`}
            >
              <div
                className={`max-w-[88%] break-words rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-line ${
                  msg.sender === 'user'
                    ? 'rounded-br-sm bg-[#070D19] text-white dark:bg-[#0B5FFF]'
                    : 'rounded-bl-sm border border-slate-200/90 bg-white text-slate-800 shadow-sm dark:border-white/10 dark:bg-[#0E1629] dark:text-slate-100'
                }`}
              >
                {msg.text}
              </div>
              <span className="mt-1.5 font-mono text-[10px] text-slate-400 tabular-nums dark:text-slate-500">
                {msg.sender === 'user' ? 'You' : 'Assistant'} · {msg.timestamp}
              </span>

              {msg.sender === 'bot' && msg.suggestEnquiry ? (
                <button
                  type="button"
                  onClick={() =>
                    openEnquiry(msg.defaultUserType, msg.defaultInterest)
                  }
                  className="group mt-2.5 inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-[#0B5FFF] px-4 text-xs font-semibold text-white transition-colors hover:bg-[#0847C2] dark:bg-[#22D3EE] dark:text-[#050914] dark:hover:bg-white"
                >
                  <span>Open Enquiry Form</span>
                  <ArrowUpRight
                    className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    aria-hidden="true"
                  />
                </button>
              ) : null}

              {msg.sender === 'bot' &&
              msg.quickReplies &&
              msg.quickReplies.length > 0 &&
              msg.id === messages[messages.length - 1]?.id &&
              !showEnquiryForm ? (
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {msg.quickReplies.map((qr) => (
                    <button
                      key={qr.id}
                      type="button"
                      disabled={sending}
                      onClick={() => void handleSend(qr.prompt)}
                      className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-left text-xs font-medium text-slate-700 transition-all hover:border-[#0B5FFF] hover:bg-blue-50/60 hover:text-[#0B5FFF] disabled:opacity-50 dark:border-white/10 dark:bg-[#0B1120] dark:text-slate-200 dark:hover:border-[#22D3EE] dark:hover:text-[#22D3EE]"
                    >
                      {qr.label}
                    </button>
                  ))}
                </div>
              ) : null}
            </motion.div>
          ))}
        </AnimatePresence>

        {sending ? (
          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            className="inline-flex items-center gap-1.5 rounded-2xl rounded-bl-sm border border-slate-200 bg-white px-4 py-3 dark:border-white/10 dark:bg-[#0E1629]"
            aria-label="Assistant is typing"
          >
            <span className="typing-dot-1 h-1.5 w-1.5 rounded-full bg-[#0B5FFF] dark:bg-[#22D3EE]" />
            <span className="typing-dot-2 h-1.5 w-1.5 rounded-full bg-[#0B5FFF] dark:bg-[#22D3EE]" />
            <span className="typing-dot-3 h-1.5 w-1.5 rounded-full bg-[#0B5FFF] dark:bg-[#22D3EE]" />
          </motion.div>
        ) : null}

        <AnimatePresence>
          {showEnquiryForm ? (
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              transition={{ duration: 0.25, ease: CINEMATIC_EASE }}
              className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-white/10 dark:bg-[#0E1629]"
            >
              <div className="mb-3 flex items-center justify-between">
                <h3 className="font-display text-sm font-semibold text-[#070D19] dark:text-white">
                  Submit Enquiry
                </h3>
                <button
                  type="button"
                  onClick={() => setShowEnquiryForm(false)}
                  className="text-xs font-medium text-slate-500 hover:text-[#070D19] dark:text-slate-400 dark:hover:text-white"
                >
                  Close form
                </button>
              </div>
              <EnquiryForm
                source="Chatbot"
                compact
                defaultUserType={enquiryDefaults.userType}
                defaultInterest={enquiryDefaults.interest}
                chatSessionKey={sessionKey}
                submitLabel="Send Enquiry"
                onSuccess={handleEnquirySuccess}
              />
            </motion.div>
          ) : null}
        </AnimatePresence>

        <div ref={endRef} />
      </div>

      {/* Input composer */}
      <form
        onSubmit={handleFormSubmit}
        className="border-t border-slate-200 bg-white px-3 py-3 dark:border-white/10 dark:bg-[#0B1120]"
      >
        <div className="flex items-center gap-2">
          <input
            type="text"
            maxLength={MAX_CHAT_LENGTH}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            disabled={sending}
            placeholder="Ask about services, training, or contact..."
            aria-label="Type your question"
            className="flex-1 rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-[#070D19] placeholder:text-slate-400 transition-colors focus:border-[#0B5FFF] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0B5FFF]/15 disabled:opacity-60 dark:border-white/10 dark:bg-[#070C17] dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-[#22D3EE]"
          />
          <button
            type="submit"
            disabled={sending || !input.trim()}
            aria-label="Send message"
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#070D19] text-white transition-colors hover:bg-[#0B5FFF] disabled:opacity-40 dark:bg-[#22D3EE] dark:text-[#050914] dark:hover:bg-white"
          >
            <Send className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
        {input.length > 480 ? (
          <p className="mt-1 text-right font-mono text-[11px] text-slate-500 tabular-nums dark:text-slate-400">
            {input.length}/{MAX_CHAT_LENGTH}
          </p>
        ) : null}
      </form>
    </section>
  );
}

export function FloatingChatbotWidget() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open]);

  return (
    <div className="fixed bottom-5 right-5 z-40 flex flex-col items-end gap-3">
      <AnimatePresence>
        {open ? (
          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 14, scale: 0.96 }}
            transition={{ duration: 0.26, ease: CINEMATIC_EASE }}
          >
            <ChatbotPanel variant="floating" onClose={() => setOpen(false)} />
          </motion.div>
        ) : null}
      </AnimatePresence>

      <motion.button
        type="button"
        whileHover={{ y: -2 }}
        whileTap={{ scale: 0.97 }}
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-label={
          open
            ? 'Close DroneTV support assistant'
            : 'Open DroneTV support assistant'
        }
        className="inline-flex h-12 items-center gap-2.5 rounded-full border border-white/15 bg-[#050914] px-5 text-sm font-semibold text-white shadow-[0_12px_36px_-8px_rgba(11,95,255,0.55)] transition-colors hover:border-[#22D3EE]/60 hover:bg-[#0B1120] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#22D3EE]"
      >
        {open ? (
          <X className="h-4 w-4 text-[#22D3EE]" aria-hidden="true" />
        ) : (
          <MessageSquare className="h-4 w-4 text-[#22D3EE]" aria-hidden="true" />
        )}
        <span className="whitespace-nowrap">
          {open ? 'Close Chat' : 'Support Chat'}
        </span>
      </motion.button>
    </div>
  );
}
