import React, { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { AlertCircle, Loader2, Pencil } from 'lucide-react';
import { BrandLogo } from '../components/ui/BrandLogo';
import { useAuth } from '../contexts/AuthContext';
import { fetchCardWithProfile } from '../lib/portfolioService';
import { isSupabaseConfigured } from '../lib/supabase';
import type { CardRecord, ProfileRecord, ProjectRecord } from '../types';
import { PublicPortfolioPage } from './PublicPortfolioPage';
import { ChatDrawer } from '../components/ui/ChatDrawer';

export const CardTapPage: React.FC = () => {
  const { cardCode = '' } = useParams<{ cardCode: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [drawerOpen, setDrawerOpen] = useState(false);
  // Added state for ChatDrawer (will be used below)
  const [chatUserId, setChatUserId] = useState<string>('');
  const [chatUserName, setChatUserName] = useState<string>('');

  const handleMessageClick = () => {
    if (!user) {
      const returnUrl = encodeURIComponent(window.location.href);
      navigate(`/login?redirect=${returnUrl}`);
      return;
    }
    setChatUserId(profile?.id || '');
    setChatUserName(profile?.username || '');
    setDrawerOpen(true);
  };

  const [card, setCard] = useState<CardRecord | null>(null);
  const [profile, setProfile] = useState<ProfileRecord | null>(null);
  const [projects, setProjects] = useState<ProjectRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [invalidMessage, setInvalidMessage] = useState<string | null>(null);

  const loadCard = useCallback(async () => {
    const cleanCode = cardCode.trim().toUpperCase();
    if (!cleanCode) {
      setInvalidMessage('Invalid or Inactive Card');
      setLoading(false);
      return;
    }

    if (!isSupabaseConfigured) {
      setInvalidMessage('Supabase is not configured in this environment.');
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setInvalidMessage(null);
      const result = await fetchCardWithProfile(cleanCode);

      if (!result.card || !result.card.is_active) {
        setInvalidMessage('Invalid or Inactive Card');
        return;
      }

      if (!result.card.owner_id) {
        navigate(`/signup?card=${encodeURIComponent(result.card.card_code)}`, {
          replace: true,
        });
        return;
      }

      setCard(result.card);
      setProfile(result.profile);
      setProjects(result.projects);
    } catch {
      setInvalidMessage('Invalid or Inactive Card');
    } finally {
      setLoading(false);
    }
  }, [cardCode, navigate]);

  useEffect(() => {
    void loadCard();
  }, [loadCard]);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#060911] px-4 text-slate-300">
        <div className="flex items-center gap-3 text-sm">
          <Loader2 className="h-4 w-4 animate-spin text-white" />
          <span>Opening UniLinked card...</span>
        </div>
      </div>
    );
  }

  if (invalidMessage || !card || !profile) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#060911] px-4 text-center text-slate-200">
        <BrandLogo />
        <div className="surface-panel mt-8 w-full max-w-md rounded-2xl p-7">
          <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl border border-white/12 bg-white/[0.04]">
            <AlertCircle className="h-5 w-5 text-rose-400" />
          </div>
          <h1 className="mt-4 font-display text-lg font-semibold text-white">
            Invalid or Inactive Card
          </h1>
          <p className="mt-2 text-sm text-slate-400">
            This UniLinked NFC card could not be found or is currently inactive.
          </p>
          <div className="mt-6 flex items-center justify-center gap-3">
            <Link
              to="/"
              className="rounded-lg bg-white px-4 py-2 text-xs font-semibold text-[#060911] transition hover:bg-slate-200"
            >
              Back to Home
            </Link>
            <Link
              to="/login"
              className="rounded-lg border border-white/12 px-4 py-2 text-xs font-medium text-slate-200 transition hover:bg-white/[0.06]"
            >
              Sign In
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const isOwner = Boolean(user && card.owner_id && user.id === card.owner_id);

  return (
    <div className="relative">
      <PublicPortfolioPage
        initialProfile={profile}
        initialProjects={projects}
      />
      {/* Message button for other users */}
      {user && profile && user.id !== profile.id && (
        <button
          onClick={handleMessageClick}
          className="fixed bottom-6 right-6 z-50 flex items-center gap-2 rounded-full bg-blue-600 px-4 py-2 text-sm font-medium text-white shadow-lg hover:bg-blue-500"
        >
          Message
        </button>
      )}
      {/* Chat drawer */}
      <ChatDrawer
        isOpen={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        otherUserId={chatUserId}
        otherUserName={chatUserName}
      />
      {isOwner && (
        <Link
          to="/dashboard"
          className="fixed bottom-5 right-5 z-50 inline-flex items-center gap-2 rounded-full bg-white px-4 py-2.5 text-xs font-semibold text-[#060911] shadow-lg transition hover:bg-slate-200"
        >
          <Pencil className="h-3.5 w-3.5" />
          Edit Profile
        </Link>
      )}
    </div>
  );
};
