import { useState, useRef, useEffect } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { MessageCircle, X, Send, Loader2, MapPin } from 'lucide-react'
import type { ChatMapState, SuggestedTable } from '../App'

// Simple inline markdown renderer: **bold**, *italic*, `code`
function renderMarkdown(text: string): React.ReactNode[] {
  const parts = text.split(/(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`)/g)
  return parts.map((part, i) => {
    if (part.startsWith('**') && part.endsWith('**'))
      return <strong key={i}>{part.slice(2, -2)}</strong>
    if (part.startsWith('*') && part.endsWith('*'))
      return <em key={i}>{part.slice(1, -1)}</em>
    if (part.startsWith('`') && part.endsWith('`'))
      return <code key={i} className="bg-ocean/10 px-1 rounded text-[11px]">{part.slice(1, -1)}</code>
    return part
  })
}

interface Message {
  role: 'user' | 'assistant'
  text: string
  suggestedTables?: SuggestedTable[]
  suggestedDate?:   string
  suggestedTime?:   string
}

const QUICK_REPLIES = [
  'Reserve a table',
  'Table for 10 people',
  'View the menu',
  'Opening hours',
]

const BACKEND_URL = import.meta.env.VITE_BACKEND_URL ?? 'http://localhost:3000'

function genSessionId() { return 'session_' + Math.random().toString(36).slice(2) }

interface Props {
  mapState:    ChatMapState
  setMapState: (s: ChatMapState) => void
}

export default function ChatWidget({ setMapState }: Props) {
  const [open,     setOpen]     = useState(false)
  const [messages, setMessages] = useState<Message[]>([
    { role: 'assistant', text: "Good evening! I'm Sofia — your host at Brezza. How can I help you today?" }
  ])
  const [input,   setInput]   = useState('')
  const [loading, setLoading] = useState(false)
  const sessionId  = useRef(genSessionId())
  const bottomRef  = useRef<HTMLDivElement>(null)
  const inputRef   = useRef<HTMLInputElement>(null)
  const navigate   = useNavigate()
  const location   = useLocation()

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, open])

  useEffect(() => {
    if (open) setTimeout(() => inputRef.current?.focus(), 300)
  }, [open])

  async function send(text: string) {
    if (!text.trim() || loading) return
    setMessages(prev => [...prev, { role: 'user', text }])
    setInput('')
    setLoading(true)
    try {
      const res = await fetch(`${BACKEND_URL}/api/chat`, {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ message: text, sessionId: sessionId.current }),
      })
      const data = await res.json() as {
        reply: string
        suggestedTables?: SuggestedTable[]
        suggestedDate?:   string
        suggestedTime?:   string
        bookingConfirmed?: unknown
      }
      if (data.suggestedTables?.length) {
        setMapState({
          suggestedTables: data.suggestedTables,
          suggestedDate:   data.suggestedDate ?? '',
          suggestedTime:   data.suggestedTime ?? '',
        })
      }
      setMessages(prev => [...prev, {
        role: 'assistant',
        text: data.reply ?? 'My apologies — something went wrong. Please call us: +45 12 34 56 78',
        suggestedTables: data.suggestedTables,
        suggestedDate:   data.suggestedDate,
        suggestedTime:   data.suggestedTime,
      }])
    } catch {
      setMessages(prev => [...prev, {
        role: 'assistant',
        text: 'My apologies — something went wrong. Please call us: +45 12 34 56 78',
      }])
    } finally {
      setLoading(false)
    }
  }

  function goToMap(date?: string, tables?: SuggestedTable[]) {
    if (date || tables?.length) {
      if (location.pathname !== '/tables') navigate('/tables')
    }
  }

  return (
    <>
      {/* Toggle button */}
      <button
        onClick={() => setOpen(o => !o)}
        className={`fixed bottom-6 right-6 z-50 w-14 h-14 flex items-center justify-center shadow-2xl transition-all duration-500 ${
          open
            ? 'bg-ocean text-shell'
            : 'bg-ocean text-shell hover:bg-deep hover:scale-105'
        }`}
        aria-label="Chat with Sofia"
      >
        {open ? <X size={20} /> : <MessageCircle size={20} />}
        {!open && (
          <span className="absolute -top-0.5 -right-0.5 w-3 h-3 bg-green-400 rounded-full border-2 border-ocean animate-pulse" />
        )}
      </button>

      {/* Chat window */}
      <div
        className={`fixed bottom-24 right-6 z-50 w-80 md:w-96 flex flex-col transition-all duration-300 origin-bottom-right ${
          open ? 'scale-100 opacity-100 pointer-events-auto' : 'scale-90 opacity-0 pointer-events-none'
        }`}
        style={{ height: '560px', maxHeight: 'calc(100vh - 120px)' }}
      >
        {/* Header */}
        <div className="bg-ocean px-5 py-4 flex items-center gap-3 flex-shrink-0">
          <div className="w-8 h-8 bg-shell/15 flex items-center justify-center flex-shrink-0">
            <span className="text-shell text-sm font-display italic">S</span>
          </div>
          <div className="flex-1 min-w-0">
            <p className="font-display text-shell text-sm tracking-wide">Sofia</p>
            <div className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 bg-green-400 rounded-full animate-pulse" />
              <p className="font-sans text-shell/60 text-[10px] tracking-wider uppercase">Personal Host · Brezza</p>
            </div>
          </div>
          <button onClick={() => setOpen(false)} className="text-shell/50 hover:text-shell transition-colors ml-auto">
            <X size={16} />
          </button>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto bg-shell border-x border-ocean/10 px-4 py-4 space-y-3">
          {messages.map((m, i) => (
            <div key={i} className={`flex flex-col ${m.role === 'user' ? 'items-end' : 'items-start'}`}>
              <div className={`max-w-[88%] px-4 py-3 text-sm font-sans leading-relaxed ${
                m.role === 'user'
                  ? 'bg-ocean text-shell'
                  : 'bg-white border border-ocean/10 text-deep/80'
              }`}>
                {m.role === 'assistant' ? renderMarkdown(m.text) : m.text}
              </div>

              {m.role === 'assistant' && m.suggestedTables && m.suggestedTables.length > 0 && (
                <button
                  onClick={() => goToMap(m.suggestedDate, m.suggestedTables)}
                  className="mt-1.5 flex items-center gap-1.5 px-3 py-1.5 border border-ocean/20 text-ocean font-sans text-[10px] tracking-wider uppercase hover:bg-ocean hover:text-shell transition-all duration-300"
                >
                  <MapPin size={10} />
                  View on floor map
                  <span className="ml-1 bg-ocean/10 text-ocean px-1.5 py-0.5 text-[9px]">
                    {m.suggestedTables.length} table{m.suggestedTables.length > 1 ? 's' : ''}
                  </span>
                </button>
              )}
            </div>
          ))}

          {loading && (
            <div className="flex justify-start">
              <div className="bg-white border border-ocean/10 px-4 py-3 flex items-center gap-2">
                <Loader2 size={12} className="animate-spin text-ocean/60" />
                <span className="font-sans text-[11px] text-deep/40 tracking-wider">Sofia is thinking…</span>
              </div>
            </div>
          )}

          {messages.length === 1 && !loading && (
            <div className="flex flex-wrap gap-2 pt-1">
              {QUICK_REPLIES.map(q => (
                <button key={q} onClick={() => send(q)}
                  className="border border-ocean/20 text-ocean/70 font-sans text-[10px] tracking-wider uppercase px-3 py-1.5 hover:bg-ocean hover:text-shell hover:border-ocean transition-all duration-300">
                  {q}
                </button>
              ))}
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        {/* Input */}
        <div className="bg-white border border-ocean/10 border-t-ocean/20 px-3 py-3 flex items-center gap-2 flex-shrink-0" style={{ borderTop: '1px solid rgba(27,77,110,0.15)' }}>
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && send(input)}
            placeholder="Ask Sofia anything…"
            className="flex-1 font-sans text-sm text-deep/80 placeholder:text-deep/30 bg-transparent focus:outline-none px-2"
          />
          <button
            onClick={() => send(input)}
            disabled={!input.trim() || loading}
            className="w-9 h-9 bg-ocean text-shell flex items-center justify-center hover:bg-deep transition-colors disabled:opacity-25 flex-shrink-0"
          >
            <Send size={14} />
          </button>
        </div>
      </div>
    </>
  )
}
