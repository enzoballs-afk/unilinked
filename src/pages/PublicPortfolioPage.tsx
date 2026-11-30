import React, { useCallback, useEffect, useState } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowUpRight,
  Award,
  Briefcase,
  Check,
  Copy,
  ExternalLink,
  FileDown,
  Github,
  Globe,
  GraduationCap,
  Linkedin,
  Loader2,
  Mail,
  MapPin,
  RefreshCw,
  Twitter,
  UserPlus,
  Users,
} from 'lucide-react';
import { BrandLogo } from '../components/ui/BrandLogo';
import { getUniversityAccent } from '../data/universities';
import { fetchPublicPortfolio, recordPortfolioView } from '../lib/portfolioService';
import { isSupabaseConfigured } from '../lib/supabase';
import type { PortfolioTheme, ProfileRecord, ProjectRecord } from '../types';
import { useAuth } from '../contexts/AuthContext';
import { ChatDrawer } from '../components/ui/ChatDrawer';

const getSocialIcon = (name: string) => {
  switch (name) {
    case 'GitHub':
      return <Github className="h-4 w-4" />;
    case 'LinkedIn':
      return <Linkedin className="h-4 w-4" />;
    case 'X':
      return <Twitter className="h-4 w-4" />;
    default:
      return <Globe className="h-4 w-4" />;
  }
};

interface PublicPortfolioPageProps {
  initialProfile?: ProfileRecord | null;
  initialProjects?: ProjectRecord[];
}

export const PublicPortfolioPage: React.FC<PublicPortfolioPageProps> = ({
  initialProfile,
  initialProjects,
}) => {
  const { username = '' } = useParams<{ username: string }>();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [profile, setProfile] = useState<ProfileRecord | null>(initialProfile ?? null);
  const [projects, setProjects] = useState<ProjectRecord[]>(initialProjects ?? []);
  const [loading, setLoading] = useState(!initialProfile);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [copiedLink, setCopiedLink] = useState(false);

  // Chat drawer state
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [chatUserId, setChatUserId] = useState<string>('');
  const [chatUserName, setChatUserName] = useState<string>('');

  const loadPortfolio = useCallback(async () => {
    if (initialProfile) {
      setProfile(initialProfile);
      setProjects(initialProjects ?? []);
      setLoading(false);
      return;
    }
    if (!isSupabaseConfigured) {
      setErrorMsg('Supabase is not configured in this environment.');
      setLoading(false);
      return;
    }
    try {
      setLoading(true);
      setErrorMsg(null);
      const result = await fetchPublicPortfolio(username);
      setProfile(result.profile);
      setProjects(result.projects);
      if (result.profile?.is_published) {
        void recordPortfolioView(username);
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to load portfolio.');
    } finally {
      setLoading(false);
    }
  }, [username, initialProfile, initialProjects]);

  useEffect(() => {
    void loadPortfolio();
  }, [loadPortfolio]);

  const handleCopyLink = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopiedLink(true);
    window.setTimeout(() => setCopiedLink(false), 2200);
  };

  const handleSaveVCard = () => {
    if (!profile) return;
    const vcard = [
      'BEGIN:VCARD',
      'VERSION:3.0',
      `FN:${profile.full_name || profile.username}`,
      `TITLE:${[profile.course, profile.university].filter(Boolean).join(' · ') || profile.professional_title}`,
      `EMAIL:${profile.contact_email}`,
      `URL:${window.location.href}`,
      `ADR:;;${profile.location};;;;`,
      'END:VCARD',
    ].join('\n');
    const blob = new Blob([vcard], { type: 'text/vcard;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${profile.username}.vcf`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  const handleMessageClick = () => {
    if (!user) {
      const returnUrl = encodeURIComponent(window.location.href);
      navigate(`/login?redirect=${returnUrl}`);
      return;
    }
    // profile.id exists here
    setChatUserId(profile?.id || '');
    setChatUserName(profile?.username || '');
    setDrawerOpen(true);
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#060911] px-4 text-slate-300">
        <div className="flex items-center gap-3 text-sm">
          <Loader2 className="h-4 w-4 animate-spin text-white" />
          <span>Loading student profile...</span>
        </div>
      </div>
    );
  }

  if (errorMsg) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#060911] px-4 text-center text-slate-200">
        <BrandLogo />
        <div className="surface-panel mt-8 w-full max-w-md rounded-2xl p-6 text-sm text-rose-200">
          <AlertCircle className="mx-auto h-6 w-6 text-rose-400" />
          <h1 className="mt-3 font-display text-xl font-semibold text-white">Unable to load profile</h1>
          <p className="mt-2 text-slate-400">{errorMsg}</p>
          <div className="mt-6 flex items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => void loadPortfolio()}
              className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-white px-4 py-2 text-xs font-semibold text-[#060911] hover:bg-slate-200"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Try Again
            </button>
            <Link
              to="/"
              className="rounded-lg border border-white/12 px-4 py-2 text-xs font-medium text-slate-300 hover:bg-white/[0.06]"
            >
              Home
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (!profile || !profile.is_published) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#060911] px-4 text-center text-slate-200">
        <BrandLogo />
        <h1 className="mt-8 font-display text-2xl font-semibold text-white">Portfolio not found</h1>
        <p className="mt-2 max-w-md text-sm text-slate-400">
          No published student portfolio exists at <span className="font-mono text-slate-300">/u/{username}</span>.
        </p>
        <div className="mt-6 flex items-center gap-3">
          <Link
            to="/discover"
            className="rounded-lg border border-white/12 px-4 py-2.5 text-xs font-medium text-slate-200 hover:bg-white/[0.06]"
          >
            Browse Campus Discovery
          </Link>
          <Link
            to="/"
            className="rounded-lg bg-white px-4 py-2.5 text-xs font-semibold text-[#060911] hover:bg-slate-200"
          >
            Back to UniLinked
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen bg-[#060911] text-slate-100">
      {/* Main portfolio content (simplified – you can expand as needed) */}
      <div className="mx-auto max-w-4xl p-6">
        <h1 className="text-3xl font-bold text-white">{profile.full_name}</h1>
        <p className="mt-2 text-slate-300">{profile.professional_title}</p>
        {/* ... other sections omitted for brevity ... */}
      </div>

      {/* Floating Message button – show when viewing someone else */}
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
    </div>
  );
};
