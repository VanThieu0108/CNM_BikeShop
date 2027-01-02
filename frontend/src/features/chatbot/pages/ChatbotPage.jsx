import { useEffect, useRef, useState } from 'react';
import { PageContainer } from '../../../components/PageContainer.jsx';
import { ChatMessageBubble } from '../components/ChatMessageBubble.jsx';
import { useChatbot } from '../hooks.js';

export function ChatbotPage() {
  const { conversations, activeId, messages, loading, sending, error, selectConversation, newConversation, removeConversation, send } = useChatbot();
  const [draft, setDraft] = useState('');
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const submit = (event) => {
    event.preventDefault();
    const text = draft.trim();
    if (!text) return;
    setDraft('');
    void send(text);
  };

  return (
    <PageContainer>
      <div className="grid gap-4 lg:grid-cols-[280px_1fr]">
        <aside className="flex flex-col rounded-3xl border border-emerald-100 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between gap-2">
            <h1 className="text-lg font-bold text-slate-900">Tư vấn xe đạp</h1>
            <button onClick={() => void newConversation()} className="rounded-xl bg-emerald-700 px-3 py-2 text-sm font-semibold text-white hover:bg-emerald-800">
              + Mới
            </button>
          </div>

          {loading ? (
            <p className="mt-4 text-sm text-slate-500">Đang tải hội thoại…</p>
          ) : conversations.length === 0 ? (
            <p className="mt-4 text-sm text-slate-500">Chưa có hội thoại nào. Nhập tin nhắn bên phải để bắt đầu.</p>
          ) : (
            <ul className="mt-4 flex flex-col gap-1">
              {conversations.map((conversation) => (
                <li key={conversation.id} className="group flex items-center gap-1">
                  <button
                    onClick={() => void selectConversation(conversation.id)}
                    className={`min-w-0 flex-1 rounded-xl px-3 py-2 text-left text-sm ${activeId === conversation.id ? 'bg-emerald-100 font-semibold text-emerald-900' : 'text-slate-600 hover:bg-slate-100'}`}
                  >
                    <span className="block truncate">{conversation.title}</span>
                    <span className="block text-xs text-slate-400">{conversation.messages_count} tin nhắn</span>
                  </button>
                  <button
                    onClick={() => void removeConversation(conversation.id)}
                    aria-label="Xóa hội thoại"
                    className="rounded-lg px-2 py-1 text-sm text-slate-300 opacity-0 hover:bg-rose-50 hover:text-rose-600 group-hover:opacity-100"
                  >
                    ×
                  </button>
                </li>
              ))}
            </ul>
          )}
        </aside>

        <section className="flex h-[70vh] flex-col rounded-3xl border border-emerald-100 bg-white shadow-sm">
          <div className="flex-1 overflow-y-auto p-5">
            {messages.length === 0 ? (
              <div className="flex h-full items-center justify-center">
                <p className="max-w-md text-center text-slate-500">
                  Chào bạn! Mình là trợ lý tư vấn xe đạp. Bạn có thể hỏi về tên xe, giá, tồn kho hoặc ngân sách — ví dụ: “Gợi ý xe dưới 15 triệu”.
                </p>
              </div>
            ) : (
              <div className="flex flex-col gap-4">
                {messages.map((message) => <ChatMessageBubble key={message.id} message={message} />)}
                {sending && (
                  <div className="flex items-start">
                    <div className="rounded-2xl bg-emerald-100 px-4 py-3 text-sm text-emerald-800">Đang trả lời…</div>
                  </div>
                )}
                <div ref={bottomRef} />
              </div>
            )}
          </div>

          {error && <p role="alert" className="mx-5 mb-2 rounded-xl bg-rose-50 px-4 py-2 text-sm text-rose-700">{error}</p>}

          <form onSubmit={submit} className="flex gap-2 border-t border-slate-100 p-4">
            <input
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              maxLength={2000}
              placeholder="Nhập câu hỏi của bạn…"
              className="min-w-0 flex-1 rounded-xl border border-slate-300 px-4 py-3 text-sm focus:border-emerald-500 focus:outline-none"
            />
            <button disabled={sending || draft.trim() === ''} className="rounded-xl bg-emerald-700 px-5 py-3 text-sm font-semibold text-white hover:bg-emerald-800 disabled:opacity-50">
              Gửi
            </button>
          </form>
        </section>
      </div>
    </PageContainer>
  );
}
