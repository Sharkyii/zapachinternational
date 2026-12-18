import { useEffect, useRef, useState } from 'react'
import { CheckCircle2, FileText, MessageSquare, MessageSquareText, Package, RotateCcw, Send, X } from 'lucide-react'
import { clsx } from 'clsx'
import Link from 'next/link'
import { SITE, whatsappLink } from '@/config/site'

interface Message {
  role: 'user' | 'assistant'
  content: string
  /** Set when the assistant has passed the visitor's details to the sales team */
  status?: 'saved' | 'not-saved'
  reference?: string
}

const GREETING: Message = {
  role: 'assistant',
  content: `Welcome to ${SITE.name}. I can help with product enquiries, quotations, samples and documentation. How may I assist you?`,
}

const QUICK_ACTIONS = [
  {
    icon: FileText,
    label: 'Product enquiry',
    hint: 'Pricing, availability & bulk orders',
    message: 'I would like to make a product enquiry.',
  },
  {
    icon: Package,
    label: 'Request a sample',
    hint: 'Evaluation quantities & COA',
    message: 'I would like to request a product sample.',
  },
  {
    icon: MessageSquare,
    label: 'Feedback',
    hint: 'Share feedback on an order or service',
    message: 'I would like to share feedback.',
  },
]

export default function Chatbot() {
  const [isOpen, setIsOpen] = useState(false)
  const [input, setInput] = useState('')
  const [messages, setMessages] = useState<Message[]>([GREETING])
  const [isLoading, setIsLoading] = useState(false)
  const endRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, isLoading])

  useEffect(() => {
    if (isOpen) inputRef.current?.focus()
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setIsOpen(false)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [isOpen])

  const send = async (override?: string) => {
    const text = (override ?? input).trim()
    if (!text || isLoading) return

    setInput('')
    const history = messages
    setMessages((prev) => [...prev, { role: 'user', content: text }])
    setIsLoading(true)

    try {
      const response = await fetch('/api/chatbot', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: text, history }),
      })
      const data = await response.json().catch(() => ({}))
      if (!response.ok || !data.reply) {
        throw new Error(
          response.status === 429
            ? 'The assistant is busy at the moment. Please try again in a minute.'
            : 'The assistant is not available at the moment.',
        )
      }

      const eventType = data.event?.type
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: data.reply,
          status: eventType === 'DATA_SAVED' ? 'saved' : eventType === 'DATA_NOT_SAVED' ? 'not-saved' : undefined,
          reference: data.event?.reference,
        },
      ])
    } catch (err) {
      const reason =
        err instanceof Error && err.message.startsWith('The assistant')
          ? err.message
          : 'We are unable to respond at the moment.'
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: `${reason} You can send your requirement on the Request a Quote page (/request-quote), email ${SITE.email} or call ${SITE.phones[0].display}.`,
        },
      ])
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <>
      {isOpen && (
        <div
          role="dialog"
          aria-label="Enquiry assistant"
          className="fixed inset-0 z-50 flex flex-col overflow-hidden bg-white shadow-[0_24px_70px_-15px_rgba(20,18,16,0.35)] sm:inset-auto sm:bottom-6 sm:right-6 sm:h-[570px] sm:max-h-[calc(100vh-100px)] sm:w-[395px] sm:rounded-xl sm:border sm:border-line"
        >
          {/* Header */}
          <div className="flex items-center justify-between border-b border-brass-500/30 bg-brand-950 px-5 py-4 text-white">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-white/10 p-1.5">
                <img src="/images/logo-mark.png" alt="" width={40} height={24} className="h-5 w-auto" />
              </div>
              <div className="leading-tight">
                <p className="font-serif text-[15px] font-semibold tracking-wide">Enquiry Assistant</p>
                <p className="mt-0.5 flex items-center gap-1.5 text-[11px] text-brass-300">
                  <span className="h-1.5 w-1.5 rounded-full bg-brass-500" aria-hidden />
                  {SITE.shortName} · Sales Desk
                </p>
              </div>
            </div>
            <div className="flex items-center gap-1">
              {messages.length > 1 && (
                <button
                  type="button"
                  onClick={() => setMessages([GREETING])}
                  className="rounded-lg p-1.5 text-brand-200 transition-colors hover:bg-white/10 hover:text-white"
                  aria-label="Start new conversation"
                  title="New chat"
                >
                  <RotateCcw size={16} />
                </button>
              )}
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="rounded-lg p-1.5 text-brand-200 transition-colors hover:bg-white/10 hover:text-white"
                aria-label="Close assistant"
              >
                <X size={19} />
              </button>
            </div>
          </div>

          {/* Messages */}
          <div className="flex-grow space-y-4 overflow-y-auto bg-paper px-4 py-5" aria-live="polite">
            {messages.map((m, idx) => (
              <div key={idx} className={clsx('flex flex-col', m.role === 'user' ? 'items-end' : 'items-start')}>
                <div
                  className={clsx(
                    'max-w-[86%] whitespace-pre-line rounded-2xl px-4 py-3 text-[13.5px] leading-relaxed shadow-xs',
                    m.role === 'user'
                      ? 'rounded-br-sm bg-brand-800 text-white'
                      : 'rounded-bl-sm border border-line bg-white text-ink',
                  )}
                >
                  <Linkified text={m.content} />
                  {m.status === 'saved' && (
                    <p className="mt-3 flex items-center gap-2 border-t border-line pt-2 text-xs font-semibold text-brass-700">
                      <CheckCircle2 size={14} aria-hidden /> Enquiry recorded{m.reference ? ` · ${m.reference}` : ''}
                    </p>
                  )}
                  {m.status === 'not-saved' && (
                    <p className="mt-3 border-t border-line pt-2 text-xs text-clove-700">
                      We could not record this enquiry automatically. Please email it to{' '}
                      <a href={`mailto:${SITE.email}`} className="font-semibold underline">
                        {SITE.email}
                      </a>{' '}
                      or send it on{' '}
                      <a
                        href={whatsappLink()}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-semibold underline"
                      >
                        WhatsApp
                      </a>
                      .
                    </p>
                  )}
                </div>
                {idx === 0 && messages.length === 1 && (
                  <div className="mt-3.5 grid w-full gap-2">
                    {QUICK_ACTIONS.map(({ icon: Icon, label, hint, message }) => (
                      <button
                        key={label}
                        type="button"
                        onClick={() => send(message)}
                        className="group flex items-center gap-3 rounded-xl border border-line bg-white px-3.5 py-3 text-left transition-all hover:border-brass-500 hover:shadow-sm"
                      >
                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-brass-700 transition-colors group-hover:bg-brass-100">
                          <Icon size={15} aria-hidden />
                        </span>
                        <span>
                          <span className="block text-[13px] font-semibold text-ink">{label}</span>
                          <span className="block text-[11.5px] text-ink-muted">{hint}</span>
                        </span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ))}
            {isLoading && (
              <div className="inline-flex items-center gap-1.5 rounded-2xl rounded-bl-sm border border-line bg-white px-4 py-3">
                <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-brass-500 [animation-delay:-0.3s]" />
                <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-brass-500 [animation-delay:-0.15s]" />
                <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-brass-500" />
              </div>
            )}
            <div ref={endRef} />
          </div>

          {/* Input */}
          <form
            onSubmit={(e) => {
              e.preventDefault()
              send()
            }}
            className="border-t border-line bg-white p-3"
          >
            <div className="flex items-center gap-2 rounded-full border border-line bg-paper pl-4 pr-1.5 py-1 focus-within:border-brass-500">
              <input
                ref={inputRef}
                type="text"
                value={input}
                maxLength={1000}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask about products, quotes or samples…"
                aria-label="Message"
                className="w-full bg-transparent py-1.5 text-base text-ink placeholder:text-ink-muted focus:outline-none sm:text-[14px]"
              />
              <button
                type="submit"
                disabled={!input.trim() || isLoading}
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-800 text-white transition-colors hover:bg-brass-600 disabled:opacity-40"
                aria-label="Send message"
              >
                <Send size={15} />
              </button>
            </div>
          </form>
        </div>
      )}

      {!isOpen && (
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          aria-label="Open enquiry assistant"
          title="Enquiry assistant"
          className="fixed bottom-5 right-5 z-30 inline-flex items-center gap-2.5 rounded-full bg-brand-950 px-4 py-3 text-sm font-semibold text-white shadow-[0_12px_32px_-8px_rgba(20,18,16,0.5)] ring-1 ring-brass-500/40 transition-all hover:-translate-y-0.5 hover:bg-brand-900 sm:bottom-6 sm:right-7"
        >
          <span className="relative flex h-2.5 w-2.5">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-brass-300 opacity-75" />
            <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-brass-500" />
          </span>
          <MessageSquareText size={18} className="text-brass-300" aria-hidden />
          <span className="hidden sm:inline">Enquiry Assistant</span>
        </button>
      )}
    </>
  )
}

/** Turns site paths (/request-quote) and e-mail addresses in a reply into links. */
function Linkified({ text }: { text: string }) {
  const parts = text.split(/((?:^|(?<=[\s(]))\/[a-z0-9-]+(?:\/[a-z0-9-]+)*|[\w.+-]+@[\w-]+\.[\w.-]+\w)/gi)
  return (
    <>
      {parts.map((part, i) => {
        if (/^\/[a-z0-9-]/i.test(part)) {
          return (
            <Link key={i} href={part} className="font-medium underline decoration-brass-500 underline-offset-2">
              {part}
            </Link>
          )
        }
        if (/^[\w.+-]+@[\w-]+\.[\w.-]+$/.test(part)) {
          return (
            <a
              key={i}
              href={`mailto:${part}`}
              className="font-medium underline decoration-brass-500 underline-offset-2"
            >
              {part}
            </a>
          )
        }
        return part
      })}
    </>
  )
}
