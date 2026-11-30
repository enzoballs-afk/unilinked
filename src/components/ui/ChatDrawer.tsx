import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { fetchConversation, sendMessage, markConversationAsRead, subscribeToMessages } from '../../lib/messageService';
import type { MessageRecord } from '../../types';

interface ChatDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  otherUserId: string;
  otherUserName?: string;
}

export const ChatDrawer: React.FC<ChatDrawerProps> = ({ isOpen, onClose, otherUserId, otherUserName }) => {
  const [messages, setMessages] = useState<MessageRecord[]>([]);
  const [input, setInput] = useState('');

  // Subscribe to realtime updates
  useEffect(() => {
    if (!isOpen) return;
    let isMounted = true;
    void (async () => {
      const conv = await fetchConversation(otherUserId);
      if (isMounted) setMessages(conv);
      // mark as read on open
      await markConversationAsRead(otherUserId);
      const channel = await subscribeToMessages((payload: any) => {
        const newMsg = payload.new as MessageRecord;
        // Only handle messages that belong to this conversation
        if (
          (newMsg.sender_id === otherUserId && newMsg.receiver_id === payload?.old?.receiver_id) ||
          (newMsg.receiver_id === otherUserId && newMsg.sender_id === payload?.old?.sender_id)
        ) {
          setMessages((prev) => [newMsg, ...prev]);
        }
      });
      return () => {
        isMounted = false;
        if (channel) channel.unsubscribe?.();
      };
    })();
    // Cleanup function for the effect
    return () => {
      isMounted = false;
    };
  }, [isOpen, otherUserId]);

  const handleSend = async () => {
    if (!input.trim()) return;
    try {
      const sent = await sendMessage(otherUserId, input.trim());
      setMessages((prev) => [sent, ...prev]);
      setInput('');
    } catch (e) {
      console.error('Failed to send message', e);
    }
  };

  // Simple UI – messages in reverse chronological order
  return (
    <div
      className={`fixed inset-0 z-50 transition-colors duration-300 ${isOpen ? 'visible bg-black/40' : 'invisible bg-black/0'}`}
      onClick={onClose}
    >
      {/* Drawer container */}
      <div
        className={`absolute bottom-0 left-0 right-0 max-h-[80vh] w-full bg-[#060911] text-slate-100 rounded-t-2xl shadow-2xl transform transition-transform duration-300 ${
          isOpen ? 'translate-y-0' : 'translate-y-full'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-2 border-b border-white/10">
          <h3 className="text-lg font-medium">Chat with {otherUserName ?? 'User'}</h3>
          <button onClick={onClose} className="p-1 text-slate-300 hover:text-white">
            <X className="h-5 w-5" />
          </button>
        </div>
        {/* Message list */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`max-w-xs p-2 rounded-lg ${msg.sender_id === msg.receiver_id ? '' : ''} ${msg.sender_id === msg.receiver_id ? '' : ''}`}
            >
              {/* Simple bubble – align left/right */}
              <div
                className={`$${msg.sender_id === msg.receiver_id ? 'bg-slate-700' : 'bg-blue-600'} p-2 rounded`}
              >
                {msg.content}
              </div>
              <div className="text-xs text-slate-400 mt-1">
                {new Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </div>
            </div>
          ))}
        </div>
        {/* Input area */}
        <div className="flex items-center gap-2 px-4 py-2 border-t border-white/10">
          <input
            className="flex-1 rounded bg-[#0a0e1a] px-3 py-2 text-sm text-slate-100 placeholder-slate-500 focus:outline-none"
            placeholder="Type a message…"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                void handleSend();
              }
            }}
          />
          <button
            onClick={handleSend}
            className="rounded bg-blue-600 px-4 py-2 text-sm font-medium hover:bg-blue-500"
          >
            Send
          </button>
        </div>
      </div>
    </div>
  );
};
