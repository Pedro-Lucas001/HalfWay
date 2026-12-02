import { useEffect, useRef, useState } from 'react';
import { Bot, MessageCircle, Send, X } from 'lucide-react';
import { enviarMensagemChatbot } from '../services/api';
import type { CadastroEmpresaPayload, ChatMessage } from '../types';

interface ChatbotWidgetProps {
  onFillForm: (dados: CadastroEmpresaPayload) => void;
  onRegistrationComplete: (email?: string) => void;
}

const INITIAL_MESSAGE: ChatMessage = {
  id: 'welcome',
  sender: 'bot',
  text: 'Olá! Sou o assistente de cadastro. Vou te guiar pelas perguntas necessárias.\n\n1. Qual é a **Razão Social** da sua empresa?',
};

const QUICK_REPLIES = [
  { label: 'Quais dados?', message: 'Quais dados são obrigatórios?' },
  { label: 'É gratuito?', message: 'O cadastro é gratuito?' },
  { label: 'Reiniciar', message: 'Reiniciar' },
];

function FormattedText({ text }: { text: string }) {
  const lines = text.split('\n');
  return (
    <>
      {lines.map((line, lineIdx) => {
        const parts = line.split(/\*\*(.*?)\*\*/g);
        return (
          <span key={lineIdx}>
            {parts.map((part, idx) =>
              idx % 2 === 1 ? (
                <strong key={idx} className="font-semibold">
                  {part}
                </strong>
              ) : (
                <span key={idx}>{part}</span>
              ),
            )}
            {lineIdx < lines.length - 1 && <br />}
          </span>
        );
      })}
    </>
  );
}

export function ChatbotWidget({ onFillForm, onRegistrationComplete }: ChatbotWidgetProps) {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([INITIAL_MESSAGE]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const lastFilledEmailRef = useRef<string | undefined>(undefined);
  const endRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, open]);

  async function sendText(texto: string) {
    const clean = texto.trim();
    if (!clean || sending) return;

    setMessages((prev) => [
      ...prev,
      { id: `u-${Date.now()}`, sender: 'usuario', text: clean },
    ]);
    setInput('');
    setSending(true);

    try {
      const data = await enviarMensagemChatbot(clean);
      setMessages((prev) => [
        ...prev,
        { id: `b-${Date.now()}`, sender: 'bot', text: data.resposta },
      ]);

      if (data.preencherFormulario) {
        lastFilledEmailRef.current = data.preencherFormulario.email;
        onFillForm(data.preencherFormulario);
      }

      if (data.cadastroConcluido) {
        onRegistrationComplete(lastFilledEmailRef.current);
      }
    } catch (err) {
      const fallback =
        err instanceof Error && err.message
          ? `Erro ao conectar com o chatbot: ${err.message}`
          : 'Erro ao conectar com o servidor do chatbot.';
      setMessages((prev) => [
        ...prev,
        { id: `err-${Date.now()}`, sender: 'bot', text: fallback },
      ]);
    } finally {
      setSending(false);
    }
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    void sendText(input);
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="fixed bottom-5 right-5 z-50 inline-flex items-center gap-2 rounded-full bg-navy px-4 py-3 text-sm font-semibold text-ivory shadow-soft hover:bg-navy-hover transition-all active:scale-[0.98]"
      >
        <MessageCircle size={18} />
        Assistente Virtual
      </button>

      {open && (
        <div className="fixed bottom-20 right-5 z-50 w-[calc(100vw-2.5rem)] max-w-sm rounded-card border border-taupe bg-ivory shadow-soft flex flex-col overflow-hidden anim-slide-up">
          <div className="flex items-center justify-between bg-navy px-4 py-3 text-ivory">
            <div className="flex items-center gap-2">
              <Bot size={18} />
              <span className="text-sm font-semibold">Assistente de Cadastro</span>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="rounded-btn p-1 text-ivory/75 hover:bg-ivory/10 hover:text-ivory transition-colors"
              aria-label="Fechar assistente"
            >
              <X size={16} />
            </button>
          </div>

          <div className="max-h-80 min-h-[240px] overflow-y-auto px-4 py-3 space-y-2.5 bg-canvas/50">
            {messages.map((m) => (
              <div
                key={m.id}
                className={`flex ${m.sender === 'usuario' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[85%] rounded-card px-3.5 py-2.5 text-xs leading-relaxed ${
                    m.sender === 'usuario'
                      ? 'bg-navy text-ivory'
                      : 'bg-ivory text-navy border border-taupe'
                  }`}
                >
                  <FormattedText text={m.text} />
                </div>
              </div>
            ))}
            {sending && (
              <div className="flex justify-start">
                <div className="rounded-card border border-taupe bg-ivory px-3.5 py-2 text-xs text-tmuted">
                  Digitando...
                </div>
              </div>
            )}
            <div ref={endRef} />
          </div>

          <div className="flex flex-wrap gap-1.5 border-t border-taupe/70 bg-sand/40 px-3 py-2">
            {QUICK_REPLIES.map((q) => (
              <button
                key={q.label}
                type="button"
                disabled={sending}
                onClick={() => void sendText(q.message)}
                className="rounded-full border border-taupe bg-ivory px-2.5 py-1 text-xs font-medium text-navy hover:bg-hover transition-colors disabled:opacity-50"
              >
                {q.label}
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="flex items-center gap-2 border-t border-taupe bg-ivory p-2.5">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Digite sua resposta..."
              autoComplete="off"
              disabled={sending}
              className="flex-1 rounded-btn border border-taupe bg-canvas px-3 py-2 text-xs text-navy focus:border-slate focus:ring-2 focus:ring-slate/20"
            />
            <button
              type="submit"
              disabled={sending || !input.trim()}
              className="inline-flex items-center justify-center rounded-btn bg-navy p-2 text-ivory hover:bg-navy-hover disabled:opacity-50 transition-colors"
              aria-label="Enviar mensagem"
            >
              <Send size={15} />
            </button>
          </form>
        </div>
      )}
    </>
  );
}
