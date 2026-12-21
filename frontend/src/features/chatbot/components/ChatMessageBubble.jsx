export function ChatMessageBubble({ message }) {
  const assistant = message.role === 'assistant';
  return <div className={`max-w-[85%] rounded-2xl px-4 py-3 ${assistant ? 'bg-emerald-100 text-emerald-950' : 'ml-auto bg-slate-900 text-white'}`}>{message.content}</div>;
}
