import { useCallback, useEffect, useRef, useState } from 'react';
import { createConversation, deleteConversation, getConversation, getConversations, sendMessage } from './api.js';

export function useChatbot() {
  const [conversations, setConversations] = useState([]);
  const [activeId, setActiveId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const activeIdRef = useRef(null);
  activeIdRef.current = activeId;

  const loadConversations = useCallback(async () => {
    try {
      const response = await getConversations();
      setConversations(response.data.data ?? []);
      setError('');
    } catch (err) {
      setError(err.apiMessage ?? 'Không tải được danh sách hội thoại.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void loadConversations(); }, [loadConversations]);

  const selectConversation = useCallback(async (id) => {
    setActiveId(id);
    setMessages([]);
    setError('');
    try {
      const response = await getConversation(id);
      setMessages(response.data.data.messages ?? []);
      setConversations((current) => current.map((c) => (c.id === id ? { ...c, ...response.data.data.conversation } : c)));
    } catch (err) {
      setError(err.apiMessage ?? 'Không tải được hội thoại.');
    }
  }, []);

  const newConversation = useCallback(async () => {
    try {
      const response = await createConversation();
      const conversation = response.data.data;
      setConversations((current) => [conversation, ...current]);
      setActiveId(conversation.id);
      setMessages([]);
      setError('');
      return conversation;
    } catch (err) {
      setError(err.apiMessage ?? 'Không tạo được hội thoại mới.');
      return null;
    }
  }, []);

  const removeConversation = useCallback(async (id) => {
    try {
      await deleteConversation(id);
      setConversations((current) => current.filter((c) => c.id !== id));
      if (activeIdRef.current === id) {
        setActiveId(null);
        setMessages([]);
      }
    } catch (err) {
      setError(err.apiMessage ?? 'Không xóa được hội thoại.');
    }
  }, []);

  const send = useCallback(async (content) => {
    const text = content.trim();
    if (!text || sending) return;

    setSending(true);
    setError('');
    try {
      let id = activeIdRef.current;
      if (!id) {
        const conversation = await createConversation();
        id = conversation.data.data.id;
        setConversations((current) => [conversation.data.data, ...current.filter((c) => c.id !== id)]);
        setActiveId(id);
        setMessages([]);
      }

      const response = await sendMessage(id, text);
      const { conversation, user_message, assistant_message } = response.data.data;
      setConversations((current) => [conversation, ...current.filter((c) => c.id !== id)]);
      setMessages((current) => [...current, user_message, assistant_message]);
    } catch (err) {
      setError(err.apiMessage ?? 'Gửi tin nhắn thất bại.');
    } finally {
      setSending(false);
    }
  }, [sending]);

  return { conversations, activeId, messages, loading, sending, error, selectConversation, newConversation, removeConversation, send, reload: loadConversations };
}
