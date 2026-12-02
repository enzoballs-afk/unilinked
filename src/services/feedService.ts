import { isSupabaseConfigured, requireSupabase } from '../lib/supabase';
import type { ProfileRecord } from '../types';

export type PostCategory = 'Project' | 'Hackathon' | 'Looking for Team' | 'Update';

export type FeedMode = 'for-you' | 'latest' | 'my-campus';

export interface Post {
  id: string;
  user_id: string;
  content: string;
  category: PostCategory | string;
  tags: string[];
  likes_count: number;
  comments_count: number;
  created_at: string;
  username: string;
  full_name: string;
  avatar_url: string | null;
  university: string | null;
  professional_title: string | null;
  liked_by_me: boolean;
}

export interface PostComment {
  id: string;
  post_id: string;
  user_id: string;
  content: string;
  created_at: string;
  username: string;
  full_name: string;
  avatar_url: string | null;
}

interface RawAuthorRow {
  username?: string | null;
  full_name?: string | null;
  avatar_url?: string | null;
  university?: string | null;
  professional_title?: string | null;
}

interface RawPostRow {
  id: string;
  user_id: string;
  content: string;
  category: string;
  tags: string[] | null;
  likes_count: number | null;
  comments_count: number | null;
  created_at: string;
  profiles?: RawAuthorRow | RawAuthorRow[] | null;
}

interface RawCommentRow {
  id: string;
  post_id: string;
  user_id: string;
  content: string;
  created_at: string;
  profiles?: RawAuthorRow | RawAuthorRow[] | null;
}

function unwrapAuthor(
  profiles: RawAuthorRow | RawAuthorRow[] | null | undefined
): RawAuthorRow {
  if (!profiles) return {};
  return Array.isArray(profiles) ? profiles[0] ?? {} : profiles;
}

function mapPostRow(row: RawPostRow, likedSet: Set<string>): Post {
  const author = unwrapAuthor(row.profiles);
  return {
    id: row.id,
    user_id: row.user_id,
    content: row.content,
    category: row.category || 'Update',
    tags: Array.isArray(row.tags) ? row.tags : [],
    likes_count: row.likes_count ?? 0,
    comments_count: row.comments_count ?? 0,
    created_at: row.created_at,
    username: author.username || 'student',
    full_name: author.full_name || author.username || 'UniLinked Student',
    avatar_url: author.avatar_url ?? null,
    university: author.university ?? null,
    professional_title: author.professional_title ?? null,
    liked_by_me: likedSet.has(row.id),
  };
}

function mapCommentRow(row: RawCommentRow): PostComment {
  const author = unwrapAuthor(row.profiles);
  return {
    id: row.id,
    post_id: row.post_id,
    user_id: row.user_id,
    content: row.content,
    created_at: row.created_at,
    username: author.username || 'student',
    full_name: author.full_name || author.username || 'UniLinked Student',
    avatar_url: author.avatar_url ?? null,
  };
}

export async function fetchFeedPosts(currentUserId?: string): Promise<Post[]> {
  if (!isSupabaseConfigured) return [];
  const sb = requireSupabase();

  const { data, error } = await sb
    .from('posts')
    .select(
      'id, user_id, content, category, tags, likes_count, comments_count, created_at, profiles(username, full_name, avatar_url, university, professional_title)'
    )
    .order('created_at', { ascending: false })
    .limit(100);

  if (error) throw error;

  const likedSet = new Set<string>();
  if (currentUserId && data && data.length > 0) {
    const postIds = data.map((p) => p.id);
    const { data: likesData } = await sb
      .from('post_likes')
      .select('post_id')
      .eq('user_id', currentUserId)
      .in('post_id', postIds);

    (likesData ?? []).forEach((row: { post_id: string }) => {
      likedSet.add(row.post_id);
    });
  }

  return ((data ?? []) as unknown as RawPostRow[]).map((row) =>
    mapPostRow(row, likedSet)
  );
}

export async function createPost(input: {
  userId: string;
  content: string;
  category: PostCategory | string;
  tags: string[];
}): Promise<Post> {
  const sb = requireSupabase();
  const { data, error } = await sb
    .from('posts')
    .insert({
      user_id: input.userId,
      content: input.content.trim(),
      category: input.category,
      tags: input.tags,
    })
    .select(
      'id, user_id, content, category, tags, likes_count, comments_count, created_at, profiles(username, full_name, avatar_url, university, professional_title)'
    )
    .single();

  if (error) throw error;
  return mapPostRow(data as unknown as RawPostRow, new Set());
}

export async function deletePost(postId: string, userId: string): Promise<void> {
  const sb = requireSupabase();
  const { error } = await sb
    .from('posts')
    .delete()
    .eq('id', postId)
    .eq('user_id', userId);

  if (error) throw error;
}

export async function togglePostLike(
  postId: string,
  userId: string,
  currentlyLiked: boolean
): Promise<number> {
  const sb = requireSupabase();

  if (currentlyLiked) {
    const { error: delError } = await sb
      .from('post_likes')
      .delete()
      .eq('post_id', postId)
      .eq('user_id', userId);
    if (delError) throw delError;
  } else {
    const { error: insError } = await sb
      .from('post_likes')
      .insert({ post_id: postId, user_id: userId });
    if (insError) throw insError;
  }

  const { count } = await sb
    .from('post_likes')
    .select('id', { count: 'exact', head: true })
    .eq('post_id', postId);

  const nextCount = count ?? 0;
  await sb.from('posts').update({ likes_count: nextCount }).eq('id', postId);
  return nextCount;
}

export async function fetchPostComments(postId: string): Promise<PostComment[]> {
  if (!isSupabaseConfigured) return [];
  const sb = requireSupabase();

  const { data, error } = await sb
    .from('post_comments')
    .select(
      'id, post_id, user_id, content, created_at, profiles(username, full_name, avatar_url)'
    )
    .eq('post_id', postId)
    .order('created_at', { ascending: true });

  if (error) throw error;
  return ((data ?? []) as unknown as RawCommentRow[]).map(mapCommentRow);
}

export async function addPostComment(input: {
  postId: string;
  userId: string;
  content: string;
}): Promise<{ comment: PostComment; commentsCount: number }> {
  const sb = requireSupabase();

  const { data, error } = await sb
    .from('post_comments')
    .insert({
      post_id: input.postId,
      user_id: input.userId,
      content: input.content.trim(),
    })
    .select(
      'id, post_id, user_id, content, created_at, profiles(username, full_name, avatar_url)'
    )
    .single();

  if (error) throw error;

  const { count } = await sb
    .from('post_comments')
    .select('id', { count: 'exact', head: true })
    .eq('post_id', input.postId);

  const commentsCount = count ?? 1;
  await sb
    .from('posts')
    .update({ comments_count: commentsCount })
    .eq('id', input.postId);

  return {
    comment: mapCommentRow(data as unknown as RawCommentRow),
    commentsCount,
  };
}

function scorePost(
  post: Post,
  currentUserProfile?: ProfileRecord | null
): number {
  const createdMs = new Date(post.created_at).getTime();
  const hoursSincePost = Math.max(0, (Date.now() - createdMs) / 3_600_000);
  const baseScore =
    (post.likes_count * 1.5 + post.comments_count * 2.5 + 1) /
    Math.pow(hoursSincePost + 2, 1.35);

  let multiplier = 1;

  const userUni = currentUserProfile?.university?.trim().toLowerCase();
  const postUni = post.university?.trim().toLowerCase();
  if (userUni && postUni && userUni === postUni) {
    multiplier *= 1.35;
  }

  if (currentUserProfile && post.tags.length > 0) {
    const userKeywords = new Set(
      [
        ...(currentUserProfile.skills ?? []),
        ...(currentUserProfile.interests ?? []).flatMap((i) =>
          i.split('|').map((s) => s.trim())
        ),
      ]
        .map((k) => k.trim().toLowerCase())
        .filter(Boolean)
    );

    let overlapCount = 0;
    for (const tag of post.tags) {
      if (userKeywords.has(tag.trim().toLowerCase())) {
        overlapCount += 1;
      }
    }

    if (overlapCount > 0) {
      const boost = Math.min(0.6, overlapCount * 0.2);
      multiplier *= 1 + boost;
    }
  }

  return baseScore * multiplier;
}

export function rankFeedPosts(
  posts: Post[],
  currentUserProfile?: ProfileRecord | null,
  mode: FeedMode = 'for-you'
): Post[] {
  if (mode === 'latest') {
    return [...posts].sort(
      (a, b) =>
        new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    );
  }

  const userUni = currentUserProfile?.university?.trim().toLowerCase();
  const filtered =
    mode === 'my-campus' && userUni
      ? posts.filter(
          (p) => (p.university ?? '').trim().toLowerCase() === userUni
        )
      : posts;

  return [...filtered].sort(
    (a, b) =>
      scorePost(b, currentUserProfile) - scorePost(a, currentUserProfile)
  );
}
