// Message service utilities for Supabase real‑time chat
import type { MessageRecord } from '../types';
import { requireSupabase } from './supabase';

/** Helper to get the current authenticated user's id */
async function getCurrentUserId(): Promise<string> {
  const sb = requireSupabase();
  const { data, error } = await sb.auth.getUser();
  if (error) throw error;
  if (!data?.user) throw new Error('User not authenticated');
  return data.user.id;
}

/** Fetch messages between the current user and another user, newest first */
export async function fetchConversation(otherUserId: string): Promise<MessageRecord[]> {
  const sb = requireSupabase();
  const uid = await getCurrentUserId();

  const { data, error } = await sb
    .from('messages')
    .select('*')
    .or(`sender_id.eq.${uid},receiver_id.eq.${uid}`)
    .order('created_at', { ascending: false });

  if (error) throw error;
  const all = data as MessageRecord[];
  return all.filter(
    (msg) =>
      (msg.sender_id === uid && msg.receiver_id === otherUserId) ||
      (msg.receiver_id === uid && msg.sender_id === otherUserId)
  );
}

/** Fetch list of conversation threads for the current user with unread counts */
export async function fetchConversationThreads(): Promise<
  Array<{ otherUserId: string; lastMessage: MessageRecord; unreadCount: number }>
> {
  const sb = requireSupabase();
  const uid = await getCurrentUserId();

  const { data, error } = await sb
    .from('messages')
    .select('*')
    .or(`sender_id.eq.${uid},receiver_id.eq.${uid}`)
    .order('created_at', { ascending: false });

  if (error) throw error;
  const messages = data as MessageRecord[];
  const threads: Record<string, { lastMessage: MessageRecord; unreadCount: number }> = {};

  messages.forEach((msg) => {
    const otherId = msg.sender_id === uid ? msg.receiver_id : msg.sender_id;
    if (!threads[otherId]) {
      threads[otherId] = { lastMessage: msg, unreadCount: 0 };
    }
    if (msg.receiver_id === uid && !msg.is_read) {
      threads[otherId].unreadCount += 1;
    }
  });

  return Object.entries(threads).map(([otherUserId, { lastMessage, unreadCount }]) => ({
    otherUserId,
    lastMessage,
    unreadCount,
  }));
}

/** Send a new message */
export async function sendMessage(receiverId: string, content: string): Promise<MessageRecord> {
  const sb = requireSupabase();
  const uid = await getCurrentUserId();
  const { data, error } = await sb
    .from('messages')
    .insert({ sender_id: uid, receiver_id: receiverId, content })
    .select('*')
    .single();
  if (error) throw error;
  return data as MessageRecord;
}

/** Mark messages as read for a conversation where the current user is the receiver */
export async function markConversationAsRead(otherUserId: string): Promise<void> {
  const sb = requireSupabase();
  const uid = await getCurrentUserId();
  const { error } = await sb
    .from('messages')
    .update({ is_read: true })
    .eq('receiver_id', uid)
    .eq('sender_id', otherUserId);
  if (error) throw error;
}

/** Subscribe to realtime changes for messages involving the current user */
export async function subscribeToMessages(callback: (payload: any) => void) {
  const sb = requireSupabase();
  const { data, error } = await sb.auth.getUser();
  if (error) throw error;
  const uid = data?.user?.id;
  if (!uid) return null;
  const channel = sb
    .channel('public:messages')
    .on(
      'postgres_changes',
      { event: '*', schema: 'public', table: 'messages', filter: `sender_id=eq.${uid},receiver_id=eq.${uid}` },
      callback
    )
    .subscribe();
  return channel;
}
