// Public Portfolio Page – refined Linear/Vercel style
import React, { useCallback, useEffect, useState } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { Loader2, Clipboard, Mail, MessageCircle, MapPin } from 'lucide-react';
import { BrandLogo } from '../components/ui/BrandLogo';
import { isSupabaseConfigured } from '../lib/supabase';
import type { ProfileRecord, ProjectRecord } from '../types';
import { useAuth } from '../contexts/AuthContext';
import { ChatDrawer } from '../components/ui/ChatDrawer';
import { fetchPublicPortfolio, recordPortfolioView } from '../lib/portfolioService';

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

  // State
  const [profile, setProfile] = useState<ProfileRecord | null>(initialProfile ?? null);
  const [projects, setProjects] = useState<ProjectRecord[]>(initialProjects ?? []);
  const [loading, setLoading] = useState(!initialProfile);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [copyFeedback, setCopyFeedback] = useState(false);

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

  const handleMessageClick = () => {
    if (!user) {
      const returnUrl = encodeURIComponent(window.location.href);
      navigate(`/login?redirect=${returnUrl}`);
      return;
    }
    if (profile) {
      setChatUserId(profile.id);
      setChatUserName(profile.username);
      setDrawerOpen(true);
    }
  };

  const handleCopyLink = () => {
    const link = `${window.location.origin}/u/${username}`;
    navigator.clipboard.writeText(link).catch(() => {});
    setCopyFeedback(true);
    setTimeout(() => setCopyFeedback(false), 2000);
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#060911] px-4 text-slate-300">
        <div className="flex items-center gap-3 text-sm">
          <Loader2 className="h-4 w-4 animate-spin text-white" />
          <span>Loading student profile…</span>
        </div>
      </div>
    );
  }

  if (errorMsg) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#060911] px-4 text-center text-slate-200">
        <BrandLogo />
        <h1 className="mt-3 font-display text-xl font-semibold text-white">Unable to load profile</h1>
        <p className="mt-2 text-slate-400">{errorMsg}</p>
        <button
          type="button"
          onClick={() => void loadPortfolio()}
          className="mt-4 inline-flex cursor-pointer items-center gap-2 rounded-lg bg-white px-4 py-2 text-xs font-semibold text-[#060911] hover:bg-slate-200"
        >
          Try Again
        </button>
        <Link to="/" className="mt-2 rounded-lg border border-white/12 px-4 py-2 text-xs font-medium text-slate-300 hover:bg-white/[0.06]">
          Home
        </Link>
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
        <Link to="/discover" className="mt-4 rounded-lg border border-white/12 px-4 py-2.5 text-xs font-medium text-slate-200 hover:bg-white/[0.06]">
          Browse Campus Discovery
        </Link>
        <Link to="/" className="mt-2 rounded-lg bg-white px-4 py-2.5 text-xs font-semibold text-[#060911] hover:bg-slate-200">
          Back to UniLinked
        </Link>
      </div>
    );
  }

  return (
    <div className="bg-[#060911] min-h-screen flex items-center justify-center py-12 px-4">
      <div className="max-w-3xl w-full rounded-2xl border border-white/10 bg-[#0B0F19] p-6 sm:p-8 shadow-2xl shadow-black/50">
        {/* Header */}
        <div className="flex justify-between items-start space-x-4">
          {/* Left side */}
          <div className="flex items-center space-x-4">
            {profile.avatar_url ? (
              <img src={profile.avatar_url} alt={profile.full_name} className="h-20 w-20 rounded-2xl border border-white/15 object-cover" />
            ) : (
              <div className="h-20 w-20 rounded-2xl border border-white/15 bg-white/5 flex items-center justify-center text-white text-lg font-medium">
                {profile.full_name?.[0] ?? 'U'}
              </div>
            )}
            <div>
              <h1 className="text-2xl font-semibold tracking-tight text-white">{profile.full_name}</h1>
              <p className="text-xs text-slate-300">{profile.professional_title}</p>
              {profile.university && (
                <p className="mt-1 text-xs border border-white/10 bg-white/[0.04] px-2 py-0.5 rounded text-slate-300 inline-block">
                  {profile.university}{profile.university_group ? ` – ${profile.university_group}` : ''}
                </p>
              )}
              {(profile.course || profile.year_level) && (
                <p className="mt-0.5 text-xs text-slate-300">
                  {profile.course ?? ''}{profile.year_level ? ` – ${profile.year_level}` : ''}
                </p>
              )}
              <p className="mt-0.5 flex items-center text-xs text-slate-300">
                <MapPin className="h-3 w-3 mr-1" />{profile.location}
              </p>
            </div>
          </div>
          {/* Right side actions */}
          <div className="flex space-x-2">
            {(!user || (user && user.id !== profile.id)) && (
              <button
                onClick={handleMessageClick}
                className="flex items-center gap-1 rounded-full bg-white px-3 py-1 text-xs font-medium text-[#060911] hover:bg-slate-200"
              >
                <MessageCircle className="h-4 w-4" /> Message
              </button>
            )}
            <button
              onClick={handleCopyLink}
              className="flex items-center gap-1 rounded-full border border-white/10 bg-white/[0.03] px-2.5 py-1 text-xs text-slate-200 hover:bg-white/[0.08]"
            >
              <Clipboard className="h-3 w-3" /> {copyFeedback ? 'Copied' : 'Copy Link'}
            </button>
            {profile.contact_email && (
              <a
                href={`mailto:${profile.contact_email}`}
                className="flex items-center gap-1 rounded-full border border-white/10 bg-white/[0.03] px-2.5 py-1 text-xs text-slate-200 hover:bg-white/[0.08]"
              >
                <Mail className="h-3 w-3" /> Email
              </a>
            )}
          </div>
        </div>

        {/* Divider */}
        <hr className="my-6 border-t border-white/10" />

        {/* Content Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Left column */}
          <div>
            {/* About */}
            {profile.bio && (
              <section className="mb-6">
                <h2 className="text-xl font-semibold text-white mb-2">ABOUT</h2>
                <p className="text-sm text-slate-200 whitespace-pre-line">{profile.bio}</p>
              </section>
            )}
            {/* Organizations */}
            {profile.organizations && profile.organizations.length > 0 && (
              <section>
                <h2 className="text-xl font-semibold text-white mb-2">ORGANIZATIONS</h2>
                <ul className="space-y-2">
                  {profile.organizations.map((org, idx) => (
                    <li
                      key={idx}
                      className="rounded-xl border border-white/8 bg-white/[0.02] p-3.5 text-sm text-slate-200"
                    >
                      <strong>{org.name}</strong> – {org.role}
                      <span className="float-right">{org.period}</span>
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </div>

          {/* Right column */}
          <div>
            {/* Skills */}
            {profile.skills && profile.skills.length > 0 && (
              <section className="mb-6">
                <h2 className="text-xl font-semibold text-white mb-2">SKILLS</h2>
                <div className="flex flex-wrap gap-2">
                  {profile.skills.map((skill, idx) => (
                    <span
                      key={idx}
                      className="rounded-md border border-white/10 bg-white/[0.04] px-2.5 py-1 text-xs text-slate-200"
                    >{skill}</span>
                  ))}
                </div>
              </section>
            )}
            {/* Interests */}
            {profile.interests && profile.interests.length > 0 && (
              <section className="mb-6">
                <h2 className="text-xl font-semibold text-white mb-2">INTERESTS</h2>
                <div className="flex flex-wrap gap-2">
                  {profile.interests.map((interest, idx) => (
                    <span
                      key={idx}
                      className="rounded-md border border-white/10 bg-white/[0.04] px-2.5 py-1 text-xs text-slate-200"
                    >{interest}</span>
                  ))}
                </div>
              </section>
            )}
            {/* Academic Achievements */}
            {profile.achievements && profile.achievements.length > 0 && (
              <section>
                <h2 className="text-xl font-semibold text-white mb-2">ACADEMIC ACHIEVEMENTS</h2>
                <div className="space-y-2">
                  {profile.achievements.map((a, idx) => (
                    <div key={idx} className="text-sm text-slate-200">{a}</div>
                  ))}
                </div>
              </section>
            )}
          </div>
        </div>

        {/* Projects (optional, keep existing styling) */}
        {projects.length > 0 && (
          <section className="mt-8">
            <h2 className="text-xl font-semibold text-white mb-4">PROJECTS</h2>
            <ul className="space-y-4">
              {projects.map((proj) => (
                <li key={proj.id} className="rounded-lg bg-white/5 p-4">
                  <h3 className="font-medium text-white">{proj.title}</h3>
                  {proj.description && (
                    <p className="mt-1 text-sm text-slate-300">{proj.description}</p>
                  )}
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* Social Links */}
        {profile.social_links && profile.social_links.length > 0 && (
          <section className="mt-8">
            <h2 className="text-xl font-semibold text-white mb-2">LINKS</h2>
            <div className="flex flex-wrap gap-2">
              {profile.social_links.map((ln, idx) => (
                <a
                  key={idx}
                  href={ln.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1 border border-white/10 bg-white/[0.03] px-2.5 py-1 text-xs text-slate-200 hover:bg-white/[0.08]"
                >
                  {ln.name}
                </a>
              ))}
            </div>
          </section>
        )}

        {/* Footer */}
        <hr className="my-6 border-t border-white/10" />
        <div className="flex justify-between text-xs text-slate-400">
          <span>Discover Students · Powered by UniLinked</span>
          <Link to="/" className="underline hover:text-white">Home</Link>
        </div>
      </div>

      {/* Chat Drawer */}
      <ChatDrawer
        isOpen={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        otherUserId={chatUserId}
        otherUserName={chatUserName}
      />
    </div>
  );
};
