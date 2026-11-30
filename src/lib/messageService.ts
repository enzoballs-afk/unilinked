import type { MessageRecord } from '../types';
import { requireSupabase } from './supabase';

/** Fetch messages between the current user and another user, sorted by newest first */
export async function fetchConversation(otherUserId: string): Promise<MessageRecord[]> {
  const sb = requireSupabase();
  const auth = sb.auth.user();
  if (!auth) throw new Error('User not authenticated');
  const uid = auth.id;
  const { data, error } = await sb
    .from('messages')
    .select('*')
    .or(`sender_id.eq.${uid},receiver_id.eq.${uid}`)
    .and(`(sender_id.eq.${otherUserId},receiver_id.eq.${uid})`)
    .or(`(sender_id.eq.${uid},receiver_id.eq.${otherUserId})`)
    .order('created_at', { ascending: false });
  if (error) throw error;
  return data as MessageRecord[];
}

/** Fetch list of conversation threads for the current user with unread counts */
export async function fetchConversationThreads(): Promise<Array<{ otherUserId: string; lastMessage: MessageRecord; unreadCount: number }>> {
  const sb = requireSupabase();
  const auth = sb.auth.user();
  if (!auth) throw new Error('User not authenticated');
  const uid = auth.id;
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
    // Update lastMessage if this msg is newer (already ordered desc, so first is newest)
    // Count unread only for messages where current user is receiver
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
: Promise<MessageRecord[]> {
  const sb = requireSupabase();
  const uid = sb.auth.user()?.id;
  if (!uid) throw new Error('User not authenticated');
  const { data, error } = await sb
    .from('messages')
    .select('*')
    .or(`sender_id.eq.${uid},receiver_id.eq.${uid}`)
    .and(`sender_id.eq.${otherUserId},receiver_id.eq.${uid}`)
    .or(`sender_id.eq.${uid},receiver_id.eq.${otherUserId}`)
    .order('created_at', { ascending: false });
  if (error) throw error;
  return data as MessageRecord[];
}

/** Send a new message */
export async function sendMessage(
  receiverId: string,
  content: string
): Promise<MessageRecord> {
  const sb = requireSupabase();
  const uid = sb.auth.user()?.id;
  if (!uid) throw new Error('User not authenticated');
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
  const uid = sb.auth.user()?.id;
  if (!uid) throw new Error('User not authenticated');
  const { error } = await sb
    .from('messages')
    .update({ is_read: true })
    .eq('receiver_id', uid)
    .eq('sender_id', otherUserId);
  if (error) throw error;
}

/** Subscribe to realtime changes for messages involving the current user */
export function subscribeToMessages(
  callback: (payload: any) => void
) {
  const sb = requireSupabase();
  const uid = sb.auth.user()?.id;
  if (!uid) return null;
  const channel = sb
    .channel('public:messages')
    .on(
      'postgres_changes',
      {
        event: '*',
        schema: 'public',
        table: 'messages',
        filter: `sender_id=eq.${uid},receiver_id=eq.${uid}`,
      },
      callback
    )
    .subscribe();
  return channel;
}
