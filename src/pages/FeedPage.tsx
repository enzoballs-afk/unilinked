import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Flame,
  GraduationCap,
  Heart,
  Loader2,
  MessageSquare,
  Send,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { Navbar } from '../components/layout/Navbar';
import { Toast } from '../components/ui/Toast';
import { useAuth } from '../contexts/AuthContext';
import { fetchOwnDashboardData } from '../lib/portfolioService';
import { isSupabaseConfigured } from '../lib/supabase';
import {
  addPostComment,
  createPost,
  deletePost,
  fetchFeedPosts,
  fetchPostComments,
  rankFeedPosts,
  togglePostLike,
  type FeedMode,
  type Post,
  type PostCategory,
  type PostComment,
} from '../services/feedService';
import type { ProfileRecord } from '../types';

const CATEGORIES: PostCategory[] = [
  'Project',
  'Hackathon',
  'Looking for Team',
  'Update',
];

const FEED_TABS: { id: FeedMode; label: string }[] = [
  { id: 'for-you', label: 'For You' },
  { id: 'latest', label: 'Latest' },
  { id: 'my-campus', label: 'My Campus' },
];

function formatRelativeTime(isoDate: string): string {
  const diffSec = Math.max(
    0,
    Math.floor((Date.now() - new Date(isoDate).getTime()) / 1000)
  );
  if (diffSec < 60) return 'just now';
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  const diffDays = Math.floor(diffHr / 24);
  if (diffDays < 7) return `${diffDays}d ago`;
  return new Date(isoDate).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  });
}

export const FeedPage: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [posts, setPosts] = useState<Post[]>([]);
  const [currentUserProfile, setCurrentUserProfile] =
    useState<ProfileRecord | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [feedMode, setFeedMode] = useState<FeedMode>('for-you');

  // Composer state
  const [content, setContent] = useState('');
  const [category, setCategory] = useState<PostCategory>('Project');
  const [tagsInput, setTagsInput] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Comments state keyed by postId
  const [expandedComments, setExpandedComments] = useState<Record<string, boolean>>({});
  const [commentsByPost, setCommentsByPost] = useState<Record<string, PostComment[]>>({});
  const [loadingComments, setLoadingComments] = useState<Record<string, boolean>>({});
  const [commentInputs, setCommentInputs] = useState<Record<string, string>>({});
  const [submittingComment, setSubmittingComment] = useState<Record<string, boolean>>({});

  const loadFeed = useCallback(async () => {
    if (!isSupabaseConfigured) {
      setErrorMsg('Supabase is not configured in this environment.');
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setErrorMsg(null);

      const [feedRows, ownData] = await Promise.all([
        fetchFeedPosts(user?.id),
        user
          ? fetchOwnDashboardData(user.id).catch(() => null)
          : Promise.resolve(null),
      ]);

      setPosts(feedRows);
      if (ownData?.profile) {
        setCurrentUserProfile(ownData.profile);
      }
    } catch (err) {
      console.error('[FeedPage] Failed to load feed:', err);
      setErrorMsg(
        err instanceof Error ? err.message : 'Unable to load the student feed.'
      );
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    void loadFeed();
  }, [loadFeed]);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 3400);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  const rankedPosts = useMemo(
    () => rankFeedPosts(posts, currentUserProfile, feedMode),
    [posts, currentUserProfile, feedMode]
  );

  const handleCreatePost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    const trimmed = content.trim();
    if (!trimmed || trimmed.length > 1500) return;

    const parsedTags = tagsInput
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);

    try {
      setSubmitting(true);
      const created = await createPost({
        userId: user.id,
        content: trimmed,
        category,
        tags: parsedTags,
      });
      setPosts((prev) => [created, ...prev]);
      setContent('');
      setTagsInput('');
      setToastMessage('Post published to the feed.');
    } catch (err) {
      setToastMessage(
        err instanceof Error ? err.message : 'Unable to publish post.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeletePost = async (postId: string) => {
    if (!user) return;
    const previous = posts;
    setPosts((prev) => prev.filter((p) => p.id !== postId));
    try {
      await deletePost(postId, user.id);
      setToastMessage('Post deleted.');
    } catch (err) {
      setPosts(previous);
      setToastMessage(
        err instanceof Error ? err.message : 'Unable to delete post.'
      );
    }
  };

  const handleToggleLike = async (post: Post) => {
    if (!user) {
      navigate('/login?redirect=/feed');
      return;
    }

    const currentlyLiked = post.liked_by_me;
    const optimisticCount = Math.max(
      0,
      post.likes_count + (currentlyLiked ? -1 : 1)
    );

    setPosts((prev) =>
      prev.map((p) =>
        p.id === post.id
          ? { ...p, liked_by_me: !currentlyLiked, likes_count: optimisticCount }
          : p
      )
    );

    try {
      const serverCount = await togglePostLike(post.id, user.id, currentlyLiked);
      setPosts((prev) =>
        prev.map((p) =>
          p.id === post.id ? { ...p, likes_count: serverCount } : p
        )
      );
    } catch {
      setPosts((prev) =>
        prev.map((p) =>
          p.id === post.id
            ? {
                ...p,
                liked_by_me: currentlyLiked,
                likes_count: post.likes_count,
              }
            : p
        )
      );
    }
  };

  const handleToggleComments = async (postId: string) => {
    const nextOpen = !expandedComments[postId];
    setExpandedComments((prev) => ({ ...prev, [postId]: nextOpen }));

    if (nextOpen && !commentsByPost[postId]) {
      try {
        setLoadingComments((prev) => ({ ...prev, [postId]: true }));
        const rows = await fetchPostComments(postId);
        setCommentsByPost((prev) => ({ ...prev, [postId]: rows }));
      } catch {
        setToastMessage('Unable to load comments.');
      } finally {
        setLoadingComments((prev) => ({ ...prev, [postId]: false }));
      }
    }
  };

  const handleAddComment = async (e: React.FormEvent, postId: string) => {
    e.preventDefault();
    if (!user) {
      navigate('/login?redirect=/feed');
      return;
    }

    const raw = (commentInputs[postId] ?? '').trim();
    if (!raw || raw.length > 500) return;

    try {
      setSubmittingComment((prev) => ({ ...prev, [postId]: true }));
      const { comment, commentsCount } = await addPostComment({
        postId,
        userId: user.id,
        content: raw,
      });

      setCommentsByPost((prev) => ({
        ...prev,
        [postId]: [...(prev[postId] ?? []), comment],
      }));
      setPosts((prev) =>
        prev.map((p) =>
          p.id === postId ? { ...p, comments_count: commentsCount } : p
        )
      );
      setCommentInputs((prev) => ({ ...prev, [postId]: '' }));
    } catch (err) {
      setToastMessage(
        err instanceof Error ? err.message : 'Unable to post comment.'
      );
    } finally {
      setSubmittingComment((prev) => ({ ...prev, [postId]: false }));
    }
  };

  return (
    <div className="min-h-screen bg-[#060911] text-slate-100">
      <Navbar />

      <main className="mx-auto max-w-3xl px-4 pb-20 pt-28 sm:px-6">
        {/* Header */}
        <div className="border-b border-white/[0.08] pb-6">
          <div className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-400">
            <Sparkles className="h-3.5 w-3.5 text-sky-400" />
            <span>Student Social &amp; Project Feed</span>
          </div>
          <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight text-white">
            Campus Feed
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Share project launches, hackathon updates, and team requests with
            students across the Philippines.
          </p>
        </div>

        {/* Post Composer or Guest Sign-In Prompt */}
        <div className="mt-6">
          {user ? (
            <form
              onSubmit={handleCreatePost}
              className="rounded-2xl border border-white/10 bg-[#0B0F19] p-5"
            >
              <textarea
                rows={3}
                maxLength={1500}
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="Share a project, hackathon update, or ask for teammates..."
                className="w-full resize-none rounded-lg border border-white/10 bg-white/[0.04] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-400 focus:border-white/25 focus:outline-none"
                required
              />

              {/* Category Pills */}
              <div className="mt-3 flex flex-wrap items-center gap-2">
                {CATEGORIES.map((cat) => {
                  const active = category === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setCategory(cat)}
                      className={`cursor-pointer rounded-full px-3 py-1 text-xs font-medium transition ${
                        active
                          ? 'bg-white text-[#060911]'
                          : 'border border-white/10 bg-white/[0.04] text-slate-300 hover:bg-white/[0.08]'
                      }`}
                    >
                      {cat}
                    </button>
                  );
                })}
              </div>

              {/* Tags + Submit */}
              <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-center">
                <input
                  type="text"
                  value={tagsInput}
                  onChange={(e) => setTagsInput(e.target.value)}
                  placeholder="Tags (comma-separated, e.g. React, UI/UX, Hackathon)"
                  className="flex-1 rounded-lg border border-white/10 bg-white/[0.04] px-3 py-1.5 text-sm text-white placeholder:text-slate-400 focus:border-white/25 focus:outline-none"
                />
                <div className="flex items-center justify-between gap-3 sm:justify-end">
                  <span className="text-xs text-slate-500">
                    {content.length}/1500
                  </span>
                  <button
                    type="submit"
                    disabled={submitting || !content.trim()}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-white px-4 py-1.5 text-sm font-medium text-[#060911] transition hover:bg-slate-200 disabled:opacity-50"
                  >
                    {submitting ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Send className="h-3.5 w-3.5" />
                    )}
                    Post
                  </button>
                </div>
              </div>
            </form>
          ) : (
            <div className="flex flex-col items-start justify-between gap-3 rounded-2xl border border-white/10 bg-[#0B0F19] p-5 sm:flex-row sm:items-center">
              <div>
                <p className="text-sm font-medium text-white">
                  Sign in to share an update
                </p>
                <p className="text-xs text-slate-400">
                  Post projects, find hackathon teammates, and join discussions.
                </p>
              </div>
              <Link
                to="/login?redirect=/feed"
                className="shrink-0 rounded-full bg-white px-4 py-2 text-xs font-semibold text-[#060911] hover:bg-slate-200"
              >
                Sign In
              </Link>
            </div>
          )}
        </div>

        {/* Feed Mode Tabs */}
        <div className="mt-6 flex items-center gap-2 border-b border-white/[0.08] pb-3">
          {FEED_TABS.map((tab) => {
            const active = feedMode === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFeedMode(tab.id)}
                className={`cursor-pointer rounded-lg px-3.5 py-1.5 text-sm font-medium transition ${
                  active
                    ? 'bg-white text-[#060911]'
                    : 'text-slate-400 hover:bg-white/[0.05] hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Feed Stream */}
        <div className="mt-6 space-y-4">
          {loading ? (
            <div className="flex min-h-[220px] items-center justify-center">
              <div className="flex items-center gap-3 text-sm text-slate-400">
                <Loader2 className="h-4 w-4 animate-spin text-white" />
                <span>Loading campus feed...</span>
              </div>
            </div>
          ) : errorMsg ? (
            <div className="rounded-2xl border border-rose-500/20 bg-rose-500/10 p-6 text-sm text-rose-200">
              {errorMsg}
            </div>
          ) : rankedPosts.length === 0 ? (
            <div className="rounded-2xl border border-white/10 bg-[#0B0F19] p-10 text-center">
              <Flame className="mx-auto h-7 w-7 text-slate-500" />
              <h2 className="mt-3 font-display text-lg font-semibold text-white">
                No posts yet
              </h2>
              <p className="mt-1 text-sm text-slate-400">
                {feedMode === 'my-campus'
                  ? 'No posts from your campus yet. Switch to For You or share the first update!'
                  : 'No posts yet—be the first to share an update!'}
              </p>
            </div>
          ) : (
            rankedPosts.map((post) => {
              const isExpanded = Boolean(expandedComments[post.id]);
              const postComments = commentsByPost[post.id] ?? [];

              return (
                <article
                  key={post.id}
                  className="rounded-2xl border border-white/10 bg-[#0B0F19] p-5"
                >
                  {/* Author Header */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <Link to={`/u/${post.username}`}>
                        {post.avatar_url ? (
                          <img
                            src={post.avatar_url}
                            alt={post.full_name}
                            className="h-10 w-10 rounded-xl border border-white/15 object-cover"
                          />
                        ) : (
                          <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/15 bg-white/[0.06] text-sm font-semibold text-white">
                            {post.full_name.charAt(0).toUpperCase()}
                          </div>
                        )}
                      </Link>
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <Link
                            to={`/u/${post.username}`}
                            className="text-sm font-semibold text-white hover:underline"
                          >
                            {post.full_name}
                          </Link>
                          {post.university && (
                            <span className="inline-flex items-center gap-1 rounded-md border border-white/10 bg-white/[0.04] px-2 py-0.5 text-[11px] text-slate-300">
                              <GraduationCap className="h-3 w-3 text-slate-400" />
                              {post.university}
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-slate-400">
                          @{post.username} · {formatRelativeTime(post.created_at)}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-0.5 text-xs font-medium text-slate-200">
                        {post.category}
                      </span>
                      {user?.id === post.user_id && (
                        <button
                          type="button"
                          onClick={() => void handleDeletePost(post.id)}
                          aria-label="Delete post"
                          className="cursor-pointer rounded-lg p-1.5 text-slate-400 transition hover:bg-white/[0.06] hover:text-rose-400"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Content */}
                  <p className="mt-4 whitespace-pre-line text-sm leading-relaxed text-slate-200">
                    {post.content}
                  </p>

                  {/* Tags */}
                  {post.tags.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {post.tags.map((tag, i) => (
                        <span
                          key={i}
                          className="rounded-md border border-white/10 bg-white/[0.03] px-2.5 py-0.5 text-xs text-slate-300"
                        >
                          #{tag}
                        </span>
                      ))}
                    </div>
                  )}

                  {/* Actions */}
                  <div className="mt-4 flex items-center gap-4 border-t border-white/[0.08] pt-3">
                    <button
                      type="button"
                      onClick={() => void handleToggleLike(post)}
                      className={`inline-flex cursor-pointer items-center gap-1.5 text-xs font-medium transition ${
                        post.liked_by_me
                          ? 'text-rose-400'
                          : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      <Heart
                        className={`h-4 w-4 ${
                          post.liked_by_me ? 'fill-rose-400' : ''
                        }`}
                      />
                      <span>{post.likes_count}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => void handleToggleComments(post.id)}
                      className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-medium text-slate-400 transition hover:text-white"
                    >
                      <MessageSquare className="h-4 w-4" />
                      <span>{post.comments_count}</span>
                    </button>
                  </div>

                  {/* Expandable Comments */}
                  {isExpanded && (
                    <div className="mt-4 space-y-3 border-t border-white/[0.08] pt-4">
                      {loadingComments[post.id] ? (
                        <div className="flex items-center gap-2 text-xs text-slate-400">
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          <span>Loading comments...</span>
                        </div>
                      ) : postComments.length > 0 ? (
                        <div className="space-y-2.5">
                          {postComments.map((c) => (
                            <div
                              key={c.id}
                              className="flex items-start gap-2.5 rounded-xl border border-white/[0.06] bg-white/[0.02] p-3"
                            >
                              <Link to={`/u/${c.username}`}>
                                {c.avatar_url ? (
                                  <img
                                    src={c.avatar_url}
                                    alt={c.full_name}
                                    className="h-7 w-7 rounded-lg object-cover"
                                  />
                                ) : (
                                  <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-white/[0.06] text-xs font-semibold text-white">
                                    {c.full_name.charAt(0).toUpperCase()}
                                  </div>
                                )}
                              </Link>
                              <div className="min-w-0 flex-1">
                                <div className="flex items-center gap-2">
                                  <Link
                                    to={`/u/${c.username}`}
                                    className="text-xs font-semibold text-white hover:underline"
                                  >
                                    {c.full_name}
                                  </Link>
                                  <span className="text-[11px] text-slate-500">
                                    {formatRelativeTime(c.created_at)}
                                  </span>
                                </div>
                                <p className="mt-0.5 text-xs leading-relaxed text-slate-300">
                                  {c.content}
                                </p>
                              </div>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <p className="text-xs text-slate-500">
                          No comments yet.
                        </p>
                      )}

                      {user ? (
                        <form
                          onSubmit={(e) => void handleAddComment(e, post.id)}
                          className="flex items-center gap-2"
                        >
                          <input
                            type="text"
                            maxLength={500}
                            value={commentInputs[post.id] ?? ''}
                            onChange={(e) =>
                              setCommentInputs((prev) => ({
                                ...prev,
                                [post.id]: e.target.value,
                              }))
                            }
                            placeholder="Write a comment..."
                            className="flex-1 rounded-lg border border-white/10 bg-white/[0.04] px-3 py-1.5 text-xs text-white placeholder:text-slate-400 focus:border-white/25 focus:outline-none"
                          />
                          <button
                            type="submit"
                            disabled={
                              submittingComment[post.id] ||
                              !(commentInputs[post.id] ?? '').trim()
                            }
                            className="cursor-pointer rounded-lg bg-white px-3 py-1.5 text-xs font-semibold text-[#060911] hover:bg-slate-200 disabled:opacity-50"
                          >
                            Reply
                          </button>
                        </form>
                      ) : (
                        <Link
                          to="/login?redirect=/feed"
                          className="inline-block text-xs text-slate-400 underline-offset-2 hover:text-white hover:underline"
                        >
                          Sign in to comment
                        </Link>
                      )}
                    </div>
                  )}
                </article>
              );
            })
          )}
        </div>
      </main>

      <Toast
        message={toastMessage}
        onDismiss={() => setToastMessage(null)}
      />
    </div>
  );
};
